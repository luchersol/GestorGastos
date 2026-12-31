package com.luchersol.gestorgastos.shared.task;

import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.luchersol.gestorgastos.backup.BackupService;
import com.luchersol.gestorgastos.backup.TipoBackup;
import com.luchersol.gestorgastos.dto.BackupDTO;

@ExtendWith(MockitoExtension.class)
class BackupStartupRunnerTest {

    @Mock
    private BackupService backupService;

    @InjectMocks
    private BackupStartupRunner runner;

    @Test
    void creaLosTresTiposCuandoNoHayCopias() {
        when(backupService.obtenerBackups()).thenReturn(List.of());

        runner.run(null);

        verify(backupService).crearBackup(TipoBackup.DIARIO);
        verify(backupService).crearBackup(TipoBackup.SEMANAL);
        verify(backupService).crearBackup(TipoBackup.MENSUAL);
    }

    @Test
    void noDuplicaCopiasDeLaSemanaNiDelMesActuales() {
        LocalDateTime ahora = LocalDateTime.now();
        when(backupService.obtenerBackups()).thenReturn(List.of(
                backup(TipoBackup.DIARIO, ahora.minusHours(1)),
                backup(TipoBackup.SEMANAL, ahora),
                backup(TipoBackup.MENSUAL, ahora)));

        runner.run(null);

        verify(backupService, never()).crearBackup(TipoBackup.DIARIO);
        verify(backupService, never()).crearBackup(TipoBackup.SEMANAL);
        verify(backupService, never()).crearBackup(TipoBackup.MENSUAL);
    }

    @Test
    void soloCreaCopiasSemanalesYMensualesSiLasUltimasSonDeOtroPeriodo() {
        LocalDateTime ahora = LocalDateTime.now();
        when(backupService.obtenerBackups()).thenReturn(List.of(
                backup(TipoBackup.DIARIO, ahora.minusHours(1)),
                backup(TipoBackup.SEMANAL, ahora.minusWeeks(1)),
                backup(TipoBackup.MENSUAL, ahora.minusMonths(1))));

        runner.run(null);

        verify(backupService, never()).crearBackup(TipoBackup.DIARIO);
        verify(backupService).crearBackup(TipoBackup.SEMANAL);
        verify(backupService).crearBackup(TipoBackup.MENSUAL);
    }

    @Test
    void compruebaCadaTipoPorSeparadoAlDeterminarSiFaltaLaCopiaDiaria() {
        LocalDateTime ahora = LocalDateTime.now();
        when(backupService.obtenerBackups()).thenReturn(List.of(
                backup(TipoBackup.SEMANAL, ahora),
                backup(TipoBackup.MENSUAL, ahora)));

        runner.run(null);

        verify(backupService).crearBackup(TipoBackup.DIARIO);
        verify(backupService, never()).crearBackup(TipoBackup.SEMANAL);
        verify(backupService, never()).crearBackup(TipoBackup.MENSUAL);
    }

    private BackupDTO backup(TipoBackup tipo, LocalDateTime fecha) {
        return new BackupDTO("backup-test.db", fecha, 0, true, tipo);
    }
}
