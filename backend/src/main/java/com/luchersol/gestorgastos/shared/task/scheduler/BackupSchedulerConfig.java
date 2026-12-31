package com.luchersol.gestorgastos.shared.task.scheduler;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

@Configuration
@EnableScheduling
@ConditionalOnProperty(name = "app.backup.scheduler.enabled", havingValue = "true")
public class BackupSchedulerConfig {
}
