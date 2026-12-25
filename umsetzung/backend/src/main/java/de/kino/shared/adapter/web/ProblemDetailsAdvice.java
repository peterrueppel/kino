package de.kino.shared.adapter.web;

import de.kino.shared.application.AggregatNichtGefunden;
import de.kino.shared.domain.DomainException;
import de.kino.shared.domain.ValidationException;
import java.net.URI;
import org.springframework.beans.TypeMismatchException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/** Bildet Fehler auf Problem Details nach RFC 9457 ab. */
@RestControllerAdvice
public class ProblemDetailsAdvice extends ResponseEntityExceptionHandler {

    private static final URI VALIDATION = URI.create("urn:problem:validation");

    @ExceptionHandler(DomainException.class)
    ProblemDetail fachlicherFehler(DomainException fehler) {
        return problem(HttpStatus.CONFLICT,
                URI.create("urn:problem:" + fehler.kontext() + ":" + fehler.code()),
                fehler.getClass().getSimpleName(), fehler.getMessage());
    }

    @ExceptionHandler(ValidationException.class)
    ProblemDetail ungueltigeEingabe(ValidationException fehler) {
        return problem(HttpStatus.BAD_REQUEST, VALIDATION, "Ungültige Eingabe", fehler.getMessage());
    }

    @ExceptionHandler(AggregatNichtGefunden.class)
    ProblemDetail nichtGefunden(AggregatNichtGefunden fehler) {
        return problem(HttpStatus.NOT_FOUND, URI.create("about:blank"), "Nicht gefunden", fehler.getMessage());
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException fehler,
            HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        String detail = fehler.getBindingResult().getFieldErrors().stream()
                .map(feld -> feld.getField() + " fehlt oder ist ungültig")
                .sorted()
                .reduce((a, b) -> a + ", " + b)
                .orElse(null);
        return handleExceptionInternal(fehler,
                problem(HttpStatus.BAD_REQUEST, VALIDATION, "Ungültige Eingabe", detail),
                headers, HttpStatus.BAD_REQUEST, request);
    }

    @Override
    protected ResponseEntity<Object> handleHttpMessageNotReadable(HttpMessageNotReadableException fehler,
            HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        return handleExceptionInternal(fehler,
                problem(HttpStatus.BAD_REQUEST, VALIDATION, "Ungültige Eingabe", "Die Anfrage ist nicht lesbar"),
                headers, HttpStatus.BAD_REQUEST, request);
    }

    @Override
    protected ResponseEntity<Object> handleMissingServletRequestParameter(
            MissingServletRequestParameterException fehler, HttpHeaders headers, HttpStatusCode status,
            WebRequest request) {
        return handleExceptionInternal(fehler,
                problem(HttpStatus.BAD_REQUEST, VALIDATION, "Ungültige Eingabe", fehler.getParameterName() + " fehlt"),
                headers, HttpStatus.BAD_REQUEST, request);
    }

    /** Parameter in Pfad oder Adresse, der sich nicht lesen lässt, z. B. ein ungültiger Tag. */
    @Override
    protected ResponseEntity<Object> handleTypeMismatch(TypeMismatchException fehler, HttpHeaders headers,
            HttpStatusCode status, WebRequest request) {
        return handleExceptionInternal(fehler,
                problem(HttpStatus.BAD_REQUEST, VALIDATION, "Ungültige Eingabe", "Ein Parameter ist ungültig"),
                headers, HttpStatus.BAD_REQUEST, request);
    }

    private static ProblemDetail problem(HttpStatus status, URI type, String title, String detail) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setType(type);
        problem.setTitle(title);
        return problem;
    }
}
