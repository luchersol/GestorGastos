package com.luchersol.gestorgastos.shared.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter 
@AllArgsConstructor 
@ConfigurationProperties(prefix = "app.backup")
public class BackupProperties {

    private final String directory;
    private final int dailyRetention = 7;
    private final int weeklyRetention = 4;
    private final int monthlyRetention = 6;

}