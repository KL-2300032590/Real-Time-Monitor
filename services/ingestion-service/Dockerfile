# ---- STAGE 1: Build ----
FROM eclipse-temurin:21-jdk AS builder
WORKDIR /app

COPY mvnw .
COPY .mvn/ .mvn
COPY pom.xml .
COPY src ./src

RUN chmod +x mvnw
RUN ./mvnw clean package -DskipTests

# ---- STAGE 2: Run ----
FROM eclipse-temurin:21-jdk
WORKDIR /app

# COPY ONLY THE REAL BOOT JAR
COPY --from=builder /app/target/ingestion-service-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8000
ENTRYPOINT ["java", "-jar", "app.jar"]
