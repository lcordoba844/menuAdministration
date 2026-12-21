import {
  Body,
  Delete,
  Get,
  HttpCode,
  JsonController,
  OnUndefined,
  Param,
  Post,
  Put,
  Req,
} from 'routing-controllers';
import { OpenAPI, ResponseSchema } from 'routing-controllers-openapi';
import { Service } from 'typedi';

import {
  CreateOrderRequest,
  OrderResponse,
  UpdateOrderRequest,
} from '@/application/order/order.dto';
import { OrderService } from '@/application/order/order.service';
import {
  Authenticated,
  AuthenticatedRequest,
} from '@/middlewares/authenticated.decorator';
import { RequirePermission } from '@/middlewares/require-permission.decorator';
import { Permission } from '@/shared/permissions';

@JsonController('/menus/:menuId/orders')
@Authenticated()
@Service()
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  @OpenAPI({
    summary: 'Get orders for a menu',
  })
  @ResponseSchema(OrderResponse, { isArray: true })
  public async getOrders(
    @Param('menuId') menuId: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<OrderResponse[]> {
    return await this.orderService.getOrders(menuId, request.auth);
  }

  @Get('/:id')
  @OpenAPI({
    summary: 'Get an order',
  })
  @ResponseSchema(OrderResponse)
  public async getOrder(
    @Param('menuId') menuId: string,
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<OrderResponse> {
    return await this.orderService.getOrder(menuId, id, request.auth);
  }

  @Post()
  @RequirePermission(Permission.PlaceOwnOrders)
  @HttpCode(201)
  @OpenAPI({ summary: 'Create a self-order for the authenticated user' })
  @ResponseSchema(OrderResponse)
  public async createOrder(
    @Param('menuId') menuId: string,
    @Req() request: AuthenticatedRequest,
    @Body() body: CreateOrderRequest,
  ): Promise<OrderResponse> {
    return await this.orderService.createOrder(
      menuId,
      request.auth.userId,
      body,
    );
  }

  @Put('/:id')
  @RequirePermission(Permission.UpdateOwnOrders)
  @OpenAPI({ summary: 'Update a self-order for the authenticated user' })
  @ResponseSchema(OrderResponse)
  public async updateOrder(
    @Param('menuId') menuId: string,
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
    @Body() body: UpdateOrderRequest,
  ): Promise<OrderResponse> {
    return await this.orderService.updateOrder(
      menuId,
      id,
      request.auth.userId,
      body,
    );
  }

  @Delete('/:id')
  @RequirePermission(Permission.CancelOwnOrders)
  @HttpCode(204)
  @OnUndefined(204)
  @OpenAPI({ summary: 'Delete a self-order for the authenticated user' })
  public async deleteOrder(
    @Param('menuId') menuId: string,
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<void> {
    await this.orderService.deleteOrder(menuId, id, request.auth.userId);
  }
}
