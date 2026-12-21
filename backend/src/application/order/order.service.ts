import {
  BadRequestError,
  ForbiddenError,
  HttpError,
  NotFoundError,
} from 'routing-controllers';
import { ForeignKeyConstraintError } from 'sequelize';
import { Service } from 'typedi';

import { AuthPayload } from '@/application/auth/auth.dto';
import {
  CreateOrderRequest,
  OrderResponse,
  UpdateOrderRequest,
} from '@/application/order/order.dto';
import Diner from '@/models/diner.model';
import Menu from '@/models/menu.model';
import MenuOption from '@/models/menu_option.model';
import Order, { OrderTargetKind } from '@/models/order.model';
import User from '@/models/user.model';
import { hasPermission, Permission } from '@/shared/permissions';

@Service()
export class OrderService {
  public async getOrders(
    menuId: string,
    auth: AuthPayload,
  ): Promise<OrderResponse[]> {
    const menu = await this.validateMenu(menuId);
    const orders = await Order.findAll({
      where: {
        menuId,
        enabled: true,
        ...this.orderVisibility(menu, auth),
      },
      order: [['createdAt', 'DESC']],
    });

    return orders.map((order) => this.toResponse(order));
  }

  public async getOrder(
    menuId: string,
    id: string,
    auth: AuthPayload,
  ): Promise<OrderResponse> {
    const menu = await this.validateMenu(menuId);
    const order = await Order.findOne({
      where: {
        id,
        menuId,
        enabled: true,
        ...this.orderVisibility(menu, auth),
      },
    });
    if (!order) {
      throw new NotFoundError('Order not found');
    }
    return this.toResponse(order);
  }

  public async createOrder(
    menuId: string,
    userId: string,
    request: CreateOrderRequest,
  ): Promise<OrderResponse> {
    await this.validateMenu(menuId, true);
    const user = await User.findOne({ where: { id: userId, enabled: true } });
    if (!user) {
      throw new BadRequestError('User does not exist or has been deleted');
    }
    const diner = await Diner.findOne({ where: { userId, enabled: true } });
    if (!diner) {
      throw new BadRequestError('User must have an enabled diner profile');
    }
    const existingOrder = await Order.findOne({
      where: { menuId, targetDinerId: diner.id, enabled: true },
    });
    if (existingOrder) {
      throw new HttpError(
        409,
        'This diner already has an active order for this menu',
      );
    }
    const menuOptionId = await this.validateMenuOption(
      menuId,
      request.menuOptionId ?? null,
    );
    try {
      const order = await Order.create({
        menuId,
        placedByUserId: userId,
        targetKind: OrderTargetKind.SELF,
        targetDinerId: diner.id,
        targetGuestName: null,
        menuOptionId,
        comment: request.comment ?? '',
        enabled: true,
        lockedAt: null,
      });

      return this.toResponse(order);
    } catch (error) {
      if (error instanceof ForeignKeyConstraintError) {
        throw new BadRequestError('An order reference does not exist');
      }
      throw error;
    }
  }

  public async updateOrder(
    menuId: string,
    id: string,
    userId: string,
    request: UpdateOrderRequest,
  ): Promise<OrderResponse> {
    const order = await this.findOrder(menuId, id, userId);
    await this.validateMenu(menuId, true);
    let menuOptionId = order.menuOptionId;
    if (request.menuOptionId !== undefined) {
      menuOptionId = await this.validateMenuOption(
        menuId,
        request.menuOptionId,
      );
    }
    try {
      const updatedOrder = await order.update({
        menuOptionId,
        comment: request.comment,
      });

      return this.toResponse(updatedOrder);
    } catch (error) {
      if (error instanceof ForeignKeyConstraintError) {
        throw new BadRequestError('An order reference does not exist');
      }
      throw error;
    }
  }

  public async deleteOrder(
    menuId: string,
    id: string,
    userId: string,
  ): Promise<void> {
    const order = await this.findOrder(menuId, id, userId);
    await this.validateMenu(menuId, true);

    await order.update({ enabled: false });
  }

  private orderVisibility(
    menu: Menu,
    auth: AuthPayload,
  ): { placedByUserId?: string } {
    if (
      hasPermission(auth.role, Permission.ViewAllOrders) ||
      (menu.createdByUserId === auth.userId &&
        hasPermission(auth.role, Permission.ViewOwnMenuOrders))
    )
      return {};
    if (hasPermission(auth.role, Permission.ViewOwnOrders))
      return { placedByUserId: auth.userId };
    throw new ForbiddenError('You do not have permission to view these orders');
  }

  private async findOrder(
    menuId: string,
    id: string,
    userId: string,
  ): Promise<Order> {
    const diner = await Diner.findOne({ where: { userId, enabled: true } });
    if (!diner) {
      throw new NotFoundError('Diner not found');
    }
    const order = await Order.findOne({
      where: {
        id,
        menuId,
        placedByUserId: userId,
        targetKind: OrderTargetKind.SELF,
        targetDinerId: diner.id,
        enabled: true,
      },
    });
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    return order;
  }

  private async validateMenu(menuId: string, forWrite = false): Promise<Menu> {
    const menu = await Menu.findOne({ where: { id: menuId, enabled: true } });
    if (!menu) {
      throw new NotFoundError('Menu not found');
    }
    if (forWrite && menu.deadlineAt.getTime() <= Date.now()) {
      throw new BadRequestError('The menu ordering deadline has passed');
    }

    return menu;
  }

  private async validateMenuOption(
    menuId: string,
    menuOptionId: string | null,
  ): Promise<string | null> {
    if (menuOptionId === null) {
      return null;
    }
    const option = await MenuOption.findOne({
      where: { id: menuOptionId, menuId, enabled: true },
    });
    if (!option) {
      throw new BadRequestError(
        'Menu option does not exist, is deleted, or belongs to another menu',
      );
    }

    return menuOptionId;
  }

  private toResponse(order: Order): OrderResponse {
    return {
      id: order.id,
      menuId: order.menuId,
      placedByUserId: order.placedByUserId,
      targetKind: order.targetKind,
      targetDinerId: order.targetDinerId ?? null,
      targetGuestName: order.targetGuestName ?? null,
      menuOptionId: order.menuOptionId ?? null,
      comment: order.comment ?? '',
      enabled: order.enabled,
      lockedAt: order.lockedAt ?? null,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }
}
