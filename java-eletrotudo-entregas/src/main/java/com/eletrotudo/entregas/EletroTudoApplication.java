package com.eletrotudo.entregas;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class EletroTudoApplication {
    public static void main(String[] args) {
        SpringApplication.run(EletroTudoApplication.class, args);
    }
}
