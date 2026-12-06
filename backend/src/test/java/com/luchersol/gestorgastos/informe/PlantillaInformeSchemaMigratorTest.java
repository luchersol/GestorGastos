package com.luchersol.gestorgastos.informe;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Path;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import org.sqlite.SQLiteDataSource;

class PlantillaInformeSchemaMigratorTest {

    @TempDir
    Path directorioTemporal;

    @Test
    void migraIdsDeTextoANumericosConservandoLasPlantillas() throws Exception {
        SQLiteDataSource dataSource = new SQLiteDataSource();
        dataSource.setUrl(
            "jdbc:sqlite:" + directorioTemporal.resolve("plantillas.db")
        );

        try (Connection connection = dataSource.getConnection();
             Statement statement = connection.createStatement()) {
            statement.execute("""
                CREATE TABLE plantillas_informe (
                    id varchar(80) not null primary key,
                    nombre varchar(50) not null,
                    configuracion_json TEXT not null,
                    archivada boolean not null,
                    personalizada boolean not null
                )
                """);
            statement.execute("""
                INSERT INTO plantillas_informe VALUES (
                    'personalizada-1',
                    'Mi informe',
                    '{"secciones":["resumen"],"estadisticas":[],"incluirGastos":true,"incluirIngresos":false,"formato":"conjunto"}',
                    1,
                    1
                )
                """);
        }

        new PlantillaInformeSchemaMigrator(dataSource).afterPropertiesSet();

        try (Connection connection = dataSource.getConnection();
             Statement statement = connection.createStatement();
             ResultSet resultado = statement.executeQuery("""
                 SELECT id, nombre, configuracion_json, archivada, personalizada
                 FROM plantillas_informe
                 """)) {
            resultado.next();
            assertEquals(1L, resultado.getLong("id"));
            assertEquals("Mi informe", resultado.getString("nombre"));
            assertTrue(
                resultado.getString("configuracion_json").contains(
                    "\"secciones\":[\"resumen\"]"
                )
            );
            assertEquals(1, resultado.getInt("archivada"));
            assertEquals(1, resultado.getInt("personalizada"));
        }
    }
}
