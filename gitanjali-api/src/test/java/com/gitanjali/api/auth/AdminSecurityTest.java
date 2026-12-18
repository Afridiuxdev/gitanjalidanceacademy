package com.gitanjali.api.auth;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.gitanjali.api.batch.AdminBatchController;
import com.gitanjali.api.batch.BatchRepository;
import com.gitanjali.api.program.ProgramRepository;
import com.gitanjali.api.student.StudentRepository;
import jakarta.servlet.http.Cookie;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(AdminBatchController.class)
@Import({SecurityConfig.class, AdminTokenService.class})
@TestPropertySource(properties = {
        "app.cors.allowed-origins=http://localhost:3000",
        "app.admin.token-secret=0123456789abcdef0123456789abcdef"})
class AdminSecurityTest {

    @Autowired MockMvc mvc;
    @Autowired AdminTokenService tokens;
    @MockitoBean BatchRepository batches;
    @MockitoBean ProgramRepository programs;
    @MockitoBean StudentRepository students;

    @Test
    void adminApiNeedsSignIn() throws Exception {
        mvc.perform(get("/api/admin/batches")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/batches").cookie(new Cookie(AdminTokenService.COOKIE, "forged.token")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void validSessionCookieIsAccepted() throws Exception {
        when(batches.findAllByOrderByProgramIdAscIdAsc()).thenReturn(List.of());
        when(programs.findAll()).thenReturn(List.of());
        mvc.perform(get("/api/admin/batches").cookie(new Cookie(AdminTokenService.COOKIE, tokens.issue("admin"))))
                .andExpect(status().isOk());
    }

    @Test
    void unknownPathsAreDenied() throws Exception {
        mvc.perform(get("/internal/anything").cookie(new Cookie(AdminTokenService.COOKIE, tokens.issue("admin"))))
                .andExpect(status().isForbidden());
    }
}
