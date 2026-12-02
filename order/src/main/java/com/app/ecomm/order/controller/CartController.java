package com.app.ecomm.order.controller;

import com.app.ecomm.order.dto.CartItemRequest;
import com.app.ecomm.order.model.CartItem;
import com.app.ecomm.order.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "https://ecommerce-microservices-yhke.netlify.app")
@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @PostMapping
    public ResponseEntity<String> addToCart(
            @RequestHeader ("X-USER-ID") String userId,
            @RequestBody CartItemRequest request) {
        if(!cartService.addToCart(userId,request)){
            return ResponseEntity.badRequest().body("Product out of stock or User not found or product not found");
        }
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }


    @PutMapping("/items/{productId}")
    public ResponseEntity<String> updateCartQuantity(
            @RequestHeader("X-USER-ID") String userId,
            @PathVariable("productId") String productId,
            @RequestParam Integer quantity) {

        boolean updated = cartService.updateCartQuantity(
                userId,
                productId,
                quantity
        );

        if (!updated) {
            return ResponseEntity.badRequest()
                    .body("Invalid quantity, product unavailable, or insufficient stock");
        }

        return ResponseEntity.ok("Cart quantity updated successfully");
    }


    @DeleteMapping("/items/{productId}")
    public ResponseEntity<Void> removeFromCart(
            @RequestHeader ("X-USER-ID") String userId,
            @PathVariable("productId") String productId
    ){
        boolean deleted = cartService.deleteItemFromCart(userId, productId);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @GetMapping
    public ResponseEntity<List<CartItem>> getCartItem(@RequestHeader ("X-USER-ID") String userId){
        return ResponseEntity.ok(cartService.getCart(userId));
    }
}
