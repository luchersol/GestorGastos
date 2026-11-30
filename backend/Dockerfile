FROM eclipse-temurin:21-jdk-jammy AS build

WORKDIR /workspace

COPY . .
RUN chmod +x mvnw && ./mvnw -B -DskipTests package

FROM eclipse-temurin:21-jre-jammy

WORKDIR /app

RUN mkdir -p /app/data && chown -R 10001:10001 /app
COPY --from=build --chown=10001:10001 /workspace/target/gestorgastos-0.0.1-SNAPSHOT.jar /app/app.jar

ENV APP_DATA_DIR=/app/data
ENV SPRING_PROFILES_ACTIVE=docker

USER 10001:10001

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
