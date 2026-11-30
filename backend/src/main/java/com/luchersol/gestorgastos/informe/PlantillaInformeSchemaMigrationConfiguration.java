package com.luchersol.gestorgastos.informe;

import java.util.Arrays;
import java.util.stream.Stream;

import javax.sql.DataSource;

import org.springframework.beans.factory.config.BeanFactoryPostProcessor;
import org.springframework.beans.factory.config.BeanDefinition;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class PlantillaInformeSchemaMigrationConfiguration {

    @Bean
    static BeanFactoryPostProcessor plantillaInformeMigrationBeforeJpa() {
        return beanFactory -> {
            BeanDefinition entityManagerFactory =
                beanFactory.getBeanDefinition("entityManagerFactory");
            String[] dependencies = entityManagerFactory.getDependsOn();
            if (
                dependencies == null ||
                Arrays.stream(dependencies).noneMatch(
                    "plantillaInformeSchemaMigrator"::equals
                )
            ) {
                entityManagerFactory.setDependsOn(
                    Stream.concat(
                        dependencies == null
                            ? Stream.empty()
                            : Arrays.stream(dependencies),
                        Stream.of("plantillaInformeSchemaMigrator")
                    ).toArray(String[]::new)
                );
            }
        };
    }

    @Bean
    PlantillaInformeSchemaMigrator plantillaInformeSchemaMigrator(
        DataSource dataSource
    ) {
        return new PlantillaInformeSchemaMigrator(dataSource);
    }
}
