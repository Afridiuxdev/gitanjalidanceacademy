package com.gitanjali.api.upload;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

class UploadControllerTest {

    static MockMultipartFile file(byte[] b) {
        return new MockMultipartFile("file", "x", "image/jpeg", b);
    }

    @Test
    void detectsRealImagesByContent() throws Exception {
        assertThat(UploadController.detectImage(file(new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0}))).isEqualTo("jpg");
        assertThat(UploadController.detectImage(file(new byte[] {(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10}))).isEqualTo("png");
        assertThat(UploadController.detectImage(file("RIFF0000WEBPVP8 ".getBytes()))).isEqualTo("webp");
        assertThat(UploadController.detectImage(file("<script>alert(1)</script>".getBytes()))).isNull();
    }
}
