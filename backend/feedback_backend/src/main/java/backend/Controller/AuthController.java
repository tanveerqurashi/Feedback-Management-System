package backend.Controller;

import backend.dto.AuthResponse;
import backend.model.User;
import backend.service.AuthService;
import backend.service.JwtService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin
public class AuthController {

        private final AuthService authService;
        private final JwtService jwtService;

        public AuthController(
                        AuthService authService,
                        JwtService jwtService) {

                this.authService = authService;
                this.jwtService = jwtService;
        }

        @PostMapping("/register")
        public ResponseEntity<AuthResponse> register(
                        @RequestBody User user) {

                User savedUser = authService.register(user);

                AuthResponse response = new AuthResponse(
                                savedUser.getId(),
                                savedUser.getName(),
                                savedUser.getEmail(),
                                savedUser.getRole());

                return ResponseEntity.ok(response);
        }

        @PostMapping("/login")
        public ResponseEntity<?> login(
                        @RequestBody Map<String, String> loginData) {

                String email = loginData.get("email");
                String password = loginData.get("password");

                User user = authService.login(email, password);

                String token = jwtService.generateToken(
                                user.getId(),
                                user.getEmail(),
                                user.getRole());

                return ResponseEntity.ok(
                                Map.of(
                                                "token", token,
                                                "id", user.getId(),
                                                "name", user.getName(),
                                                "email", user.getEmail(),
                                                "role", user.getRole()));
        }

        @PostMapping("/forgot-password")
        public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
                try {
                        String email = request.get("email");
                        String newPassword = request.get("newPassword");

                        authService.resetPassword(email, newPassword);

                        return ResponseEntity.ok(Map.of("message", "Password updated successfully!"));
                } catch (Exception e) {
                        return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
                }
        }

}