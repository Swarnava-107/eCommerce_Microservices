
package com.app.ecomm.order.service;

import com.app.ecomm.order.client.ProductClient;
import com.app.ecomm.order.client.UserClient;
import com.app.ecomm.order.dto.CartItemRequest;
import com.app.ecomm.order.model.CartItem;
import com.app.ecomm.order.repository.CartRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CartService {

    private final CartRepository cartRepository;
    private final ProductClient productClient;
    private final UserClient userClient;

    public boolean addToCart(String userId, CartItemRequest request) {

        if (request.getQuantity() == null || request.getQuantity() <= 0) {
            return false;
        }

        // Validate user
        try {
            UserClient.UserResponse user =
                    userClient.getUserById(Long.valueOf(userId));

            if (user == null) {
                return false;
            }

        } catch (org.springframework.web.client.HttpClientErrorException.NotFound e) {
            return false;
        }

        ProductClient.ProductResponse product =
                productClient.getProductById(
                        Long.valueOf(request.getProductId())
                );

        if (product == null || !product.isActive()
                || product.getProductStockQuantity() == null) {
            return false;
        }

        Long userIdLong = Long.valueOf(userId);
        Long productIdLong = Long.valueOf(request.getProductId());

        CartItem existingCartItem =
                cartRepository.findByUserIdAndProductId(
                        userIdLong, productIdLong
                );

        int existingQuantity = existingCartItem == null
                ? 0
                : existingCartItem.getQuantity();

        if (existingQuantity + request.getQuantity()
                > product.getProductStockQuantity()) {
            return false;
        }

        if (existingCartItem != null) {
            existingCartItem.setQuantity(
                    existingQuantity + request.getQuantity()
            );
            existingCartItem.setPrice(product.getProductPrice());
            cartRepository.save(existingCartItem);
        } else {
            CartItem newCartItem = new CartItem();
            newCartItem.setUserId(userIdLong);
            newCartItem.setProductId(productIdLong);
            newCartItem.setQuantity(request.getQuantity());
            newCartItem.setPrice(product.getProductPrice());

            cartRepository.save(newCartItem);
        }

        return true;
    }


    public boolean updateCartQuantity(String userId, String productId, Integer quantity) {

        if (quantity == null || quantity <= 0) {
            return false;
        }

        Long userIdLong = Long.valueOf(userId);
        Long productIdLong = Long.valueOf(productId);

        CartItem cartItem = cartRepository.findByUserIdAndProductId(
                userIdLong,
                productIdLong
        );

        if (cartItem == null) {
            return false;
        }

        ProductClient.ProductResponse product =
                productClient.getProductById(productIdLong);

        if (product == null || !product.isActive()
                || product.getProductStockQuantity() == null) {
            return false;
        }

        if (quantity > product.getProductStockQuantity()) {
            return false;
        }

        cartItem.setQuantity(quantity);
        cartItem.setPrice(product.getProductPrice());

        cartRepository.save(cartItem);

        return true;
    }


    public boolean deleteItemFromCart(String userId, String productId) {

        CartItem cartItem =
                cartRepository.findByUserIdAndProductId(
                        Long.valueOf(userId),
                        Long.valueOf(productId)
                );

        if (cartItem != null) {
            cartRepository.delete(cartItem);
            return true;
        }

        return false;
    }

    public List<CartItem> getCart(String userId) {
        return cartRepository.findByUserId(Long.valueOf(userId));
    }

    public void clearCart(String userId) {
        cartRepository.deleteByUserId(Long.valueOf(userId));
    }
}
