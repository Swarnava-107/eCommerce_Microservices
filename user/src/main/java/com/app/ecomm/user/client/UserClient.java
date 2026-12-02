
package com.app.ecomm.order.client;

import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
@RequiredArgsConstructor
public class UserClient {

    @Value("${user.service.url}")
    private String userServiceUrl;

    private final RestClient.Builder restClientBuilder;

    public UserResponse getUserById(Long userId) {

        return restClientBuilder
                .baseUrl(userServiceUrl)
                .build()
                .get()
                .uri("/api/users/{id}", userId)
                .retrieve()
                .body(UserResponse.class);
    }

    @Data
    public static class UserResponse {
        private Long id;
        private String firstName;
        private String lastName;
        private String email;
    }
}
