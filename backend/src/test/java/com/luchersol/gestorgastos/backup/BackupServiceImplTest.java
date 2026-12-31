package com.luchersol.gestorgastos.backup;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.sqlite.SQLiteDataSource;

import com.luchersol.gestorgastos.dto.BackupDTO;
import com.luchersol.gestorgastos.shared.config.BackupProperties;
import com.luchersol.gestorgastos.shared.exception.BackupException;

class BackupServiceImplTest {

    @TempDir
    Path directorioTemporal;

    @Test
    void restauraLaCopiaYConservaUnaCopiaDiariaDelEstadoAnterior() throws Exception {
        SQLiteDataSource dataSource = crearDataSource();
        try (Connection connection = dataSource.getConnection();
                Statement statement = connection.createStatement()) {
            statement.execute("CREATE TABLE datos (valor TEXT)");
            statement.execute("INSERT INTO datos VALUES ('original')");
        }

        BackupServiceImpl servicio = crearServicio(dataSource);
        BackupDTO backup = servicio.crearBackup(TipoBackup.SEMANAL);

        try (Connection connection = dataSource.getConnection();
                Statement statement = connection.createStatement()) {
            statement.executeUpdate("UPDATE datos SET valor = 'actualizado'");
        }

        servicio.restaurar(backup.getNombre());

        try (Connection connection = dataSource.getConnection();
                Statement statement = connection.createStatement();
                ResultSet resultado = statement.executeQuery("SELECT valor FROM datos")) {
            resultado.next();
            assertEquals("original", resultado.getString("valor"));
        }

        assertEquals(2, servicio.obtenerBackups().size());
    }

    @Test
    void rechazaRestaurarUnaCopiaNoValida() throws Exception {
        SQLiteDataSource dataSource = crearDataSource();
        Path rutaBackup = directorioTemporal.resolve("backups").resolve("semanales");
        Files.createDirectories(rutaBackup);
        Files.writeString(
                rutaBackup.resolve("backup_2026-01-01_00-00-00-000.db"),
                "no es una base de datos");

        BackupServiceImpl servicio = crearServicio(dataSource);

        assertThrows(
                BackupException.class,
                () -> servicio.restaurar("backup_2026-01-01_00-00-00-000.db"));
    }

    private SQLiteDataSource crearDataSource() {
        SQLiteDataSource dataSource = new SQLiteDataSource();
        dataSource.setUrl("jdbc:sqlite:" + directorioTemporal.resolve("datos.db"));
        return dataSource;
    }

    private BackupServiceImpl crearServicio(SQLiteDataSource dataSource) {
        return new BackupServiceImpl(
                dataSource,
                new BackupProperties(directorioTemporal.resolve("backups").toString()));
    }
}
