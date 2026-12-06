package com.luchersol.gestorgastos.informe;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

import javax.sql.DataSource;

import org.springframework.beans.factory.InitializingBean;

final class PlantillaInformeSchemaMigrator implements InitializingBean {

    private final DataSource dataSource;

    PlantillaInformeSchemaMigrator(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Override
    public void afterPropertiesSet() throws SQLException {
        try (Connection connection = dataSource.getConnection()) {
            if (!tablaExiste(connection, "plantillas_informe")) {
                return;
            }
            if (columnaIdEsNumerica(connection)) {
                return;
            }
            migrar(connection);
        }
    }

    private boolean tablaExiste(Connection connection, String nombre)
        throws SQLException {
        try (Statement statement = connection.createStatement();
             ResultSet resultado = statement.executeQuery(
                 "SELECT 1 FROM sqlite_master "
                     + "WHERE type = 'table' AND name = '" + nombre + "'"
             )) {
            return resultado.next();
        }
    }

    private boolean columnaIdEsNumerica(Connection connection)
        throws SQLException {
        try (Statement statement = connection.createStatement();
             ResultSet columnas = statement.executeQuery(
                 "PRAGMA table_info('plantillas_informe')"
             )) {
            while (columnas.next()) {
                if ("id".equalsIgnoreCase(columnas.getString("name"))) {
                    return "INTEGER".equalsIgnoreCase(
                        columnas.getString("type")
                    ) && columnas.getInt("pk") == 1;
                }
            }
        }
        throw new SQLException(
            "La tabla plantillas_informe no contiene la columna id."
        );
    }

    private void migrar(Connection connection) throws SQLException {
        if (tablaExiste(connection, "plantillas_informe_legacy")) {
            throw new SQLException(
                "Existe una tabla de migración previa "
                    + "plantillas_informe_legacy; no se modificaron datos."
            );
        }

        boolean autoCommit = connection.getAutoCommit();
        connection.setAutoCommit(false);
        try (Statement statement = connection.createStatement()) {
            statement.execute("""
                CREATE TABLE plantillas_informe_new (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    nombre varchar(50) not null,
                    configuracion_json TEXT not null,
                    archivada boolean not null,
                    personalizada boolean not null
                )
                """);
            statement.execute("""
                INSERT INTO plantillas_informe_new (
                    nombre,
                    configuracion_json,
                    archivada,
                    personalizada
                )
                SELECT nombre, configuracion_json, archivada, personalizada
                FROM plantillas_informe
                """);
            statement.execute(
                "ALTER TABLE plantillas_informe "
                    + "RENAME TO plantillas_informe_legacy"
            );
            statement.execute(
                "ALTER TABLE plantillas_informe_new "
                    + "RENAME TO plantillas_informe"
            );
            statement.execute("DROP TABLE plantillas_informe_legacy");
            connection.commit();
        } catch (SQLException e) {
            connection.rollback();
            throw e;
        } finally {
            connection.setAutoCommit(autoCommit);
        }
    }
}
