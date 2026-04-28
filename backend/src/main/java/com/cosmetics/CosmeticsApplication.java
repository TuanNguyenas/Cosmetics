package com.cosmetics;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class CosmeticsApplication {

	public static void main(String[] args) {
		SpringApplication.run(CosmeticsApplication.class, args);
	}
}
