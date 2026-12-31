package com.luchersol.gestorgastos.shared.task;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.temporal.WeekFields;
import java.util.Comparator;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import com.luchersol.gestorgastos.backup.BackupService;
import com.luchersol.gestorgastos.backup.TipoBackup;
import com.luchersol.gestorgastos.dto.BackupDTO;

import lombok.RequiredArgsConstructor;


@Component
@RequiredArgsConstructor 
public class BackupStartupRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(BackupStartupRunner.class);

    private final BackupService backupService;


    @Override
    public void run(ApplicationArguments args) {

        try {
            log.info("Comprobando estado de las copias de seguridad...");
            List<BackupDTO> backups = backupService.obtenerBackups();
            LocalDateTime ahora = LocalDateTime.now();

            BackupDTO ultimoDiario = obtenerUltimoBackup(backups, TipoBackup.DIARIO);
            if (ultimoDiario == null || ultimoDiario.getFecha().isBefore(ahora.minusHours(24))) {
                log.info("No existe una copia diaria reciente. Creando una nueva...");
                backupService.crearBackup(TipoBackup.DIARIO);
            } else {
                log.info("Existe una copia diaria reciente.");
            }

            BackupDTO ultimoSemanal = obtenerUltimoBackup(backups, TipoBackup.SEMANAL);
            if (ultimoSemanal == null || !esMismaSemana(ultimoSemanal.getFecha(), ahora)) {
                log.info("No existe una copia semanal de esta semana. Creando una nueva...");
                backupService.crearBackup(TipoBackup.SEMANAL);
            } else {
                log.info("Existe una copia semanal de esta semana.");
            }

            BackupDTO ultimoMensual = obtenerUltimoBackup(backups, TipoBackup.MENSUAL);
            if (ultimoMensual == null
                    || !YearMonth.from(ultimoMensual.getFecha()).equals(YearMonth.from(ahora))) {
                log.info("No existe una copia mensual de este mes. Creando una nueva...");
                backupService.crearBackup(TipoBackup.MENSUAL);
            } else {
                log.info("Existe una copia mensual de este mes.");
            }

        } catch (Exception e) {
            log.error("No se pudo comprobar o crear el backup de inicio.", e);
        }
    }

    private BackupDTO obtenerUltimoBackup(List<BackupDTO> backups, TipoBackup tipo) {
        return backups.stream()
                .filter(backup -> backup.getTipo() == tipo)
                .max(Comparator.comparing(BackupDTO::getFecha))
                .orElse(null);
    }

    private boolean esMismaSemana(LocalDateTime fecha, LocalDateTime ahora) {
        WeekFields semanaIso = WeekFields.ISO;
        return fecha.get(semanaIso.weekBasedYear()) == ahora.get(semanaIso.weekBasedYear())
                && fecha.get(semanaIso.weekOfWeekBasedYear())
                        == ahora.get(semanaIso.weekOfWeekBasedYear());
    }
}