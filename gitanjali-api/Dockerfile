# Production image for the API (Spring Boot, Java 21).
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src src
RUN mvn -q -B package

FROM eclipse-temurin:21-jre
RUN useradd --system --uid 10001 app && mkdir -p /app/uploads && chown app /app/uploads
WORKDIR /app
COPY --from=build /src/target/gitanjali-api-*.jar app.jar
USER app
ENV UPLOAD_DIR=/app/uploads TZ=Asia/Kolkata
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=70", "-jar", "app.jar"]
