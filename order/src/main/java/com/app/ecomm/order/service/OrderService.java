package com.app.ecomm.order.service;

import com.app.ecomm.order.model.*;
import com.app.ecomm.order.model.OrderItem;
import com.app.ecomm.order.dto.OrderItemDTO;
import com.app.ecomm.order.dto.OrderResponse;
//import com.app.ecomm.order.model.CartItem;
//import com.app.ecomm.order.model.Order;
//import com.app.ecomm.order.model.OrderStatus;
import com.app.ecomm.order.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import com.app.ecomm.order.client.UserClient;
import com.app.ecomm.order.client.ProductClient;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final CartService cartService;
    private final UserClient userClient;
//    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final ProductClient productClient;

    public Optional<OrderResponse> createOrder (String userId) {

// Validate user
        try {
            Long.valueOf(userId);
        } catch (NumberFormatException e) {
            return Optional.empty();
        }

        try {
            UserClient.UserResponse user =
                    userClient.getUserById(Long.valueOf(userId));

            if (user == null) {
                return Optional.empty();
            }

        } catch (org.springframework.web.client.HttpClientErrorException.NotFound e) {
            return Optional.empty();
        }

// Validate cart
        List<CartItem> cartItems = cartService.getCart(userId);

        if (cartItems.isEmpty()) {
            return Optional.empty();
        }

        // Validate stock for all cart items
        for (CartItem item : cartItems) {

            ProductClient.ProductResponse product;

            try {
                product = productClient.getProductById(item.getProductId());
            } catch (org.springframework.web.client.RestClientException e) {
                return Optional.empty();
            }

            if (product == null
                    || !product.isActive()
                    || product.getProductStockQuantity() == null
                    || product.getProductStockQuantity() < item.getQuantity()) {

                return Optional.empty();
            }
        }

        // Reduce product stock
        for (CartItem item : cartItems) {

            boolean reduced;

            try {
                reduced = productClient.reduceStock(
                        item.getProductId(),
                        item.getQuantity()
                );
            } catch (org.springframework.web.client.RestClientException e) {
                return Optional.empty();
            }

            if (!reduced) {
                return Optional.empty();
            }
        }


//        // Validate for user
//        Optional<User> userOptional = userRepository.findById(Long.valueOf(userId));
//        if(userOptional.isEmpty()) {
//            return Optional.empty();
//        }
//        User user = userOptional.get();

        // Calculate total price
        BigDecimal totalPrice = cartItems.stream()
                .map(item -> item.getPrice().multiply(
                        BigDecimal.valueOf(item.getQuantity())
                ))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Create order
        Order order = new Order();
        order.setUserId(Long.valueOf(userId));
        order.setStatus (OrderStatus.CONFIRMED);
        order.setTotalAmount (totalPrice);
        List<OrderItem> orderItems = cartItems.stream()
                .map(item -> new OrderItem(
                        null, item.getProductId(),
                        item.getQuantity(),
                        item.getPrice(),
                        order
                ))
                .toList();

        order.setItems(orderItems);
        Order savedOrder = orderRepository.save(order);

        // Clear the cart
        cartService.clearCart(userId);

        return Optional.of(mapToOrderResponse(savedOrder));
    }


    public List<OrderResponse> getUserOrders(String userId) {
        return orderRepository.findByUserId(Long.valueOf(userId))
                .stream()
                .map(this::mapToOrderResponse)
                .toList();
    }


    private OrderResponse mapToOrderResponse(Order savedOrder) {
        return new OrderResponse(
                savedOrder.getId(),
                savedOrder.getTotalAmount(),
                savedOrder.getStatus(),
                savedOrder.getItems().stream()
                        .map(orderItem ->
                            new OrderItemDTO(
                                    orderItem.getId(),
                                    orderItem.getProductId(),
                                    orderItem.getQuantity(),
                                    orderItem.getPrice()
                            ))
                        .toList(),
                savedOrder.getCreatedAt()
        );
    }
}