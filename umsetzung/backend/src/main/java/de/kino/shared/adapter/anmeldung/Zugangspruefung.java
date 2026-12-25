package de.kino.shared.adapter.anmeldung;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.List;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Prüft vor jedem Aufruf der API {@link ErlaubtFuer} und {@link Oeffentlich}. Fehlt beides, ist der Aufruf gesperrt. */
@Component
public class Zugangspruefung implements HandlerInterceptor, WebMvcConfigurer {

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(this).addPathPatterns("/api/**");
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (handler instanceof HandlerMethod methode) {
            ErlaubtFuer erlaubt = erlaubtFuer(methode);
            if (erlaubt != null) {
                verlange(erlaubt.value());
            } else if (!AnnotatedElementUtils.hasAnnotation(methode.getBeanType(), Oeffentlich.class)) {
                throw new AccessDeniedException("Kein Zugang festgelegt");
            }
        }
        return true;
    }

    /** Für Fälle, die von den Angaben im Aufruf abhängen. */
    public static void verlange(Rolle... rollen) {
        List<Rolle> vorhandene = Rolle.von(SecurityContextHolder.getContext().getAuthentication());
        if (List.of(rollen).stream().noneMatch(vorhandene::contains)) {
            throw new AccessDeniedException("Rolle fehlt");
        }
    }

    private static ErlaubtFuer erlaubtFuer(HandlerMethod methode) {
        ErlaubtFuer anDerMethode = AnnotatedElementUtils.findMergedAnnotation(methode.getMethod(), ErlaubtFuer.class);
        return anDerMethode != null ? anDerMethode
                : AnnotatedElementUtils.findMergedAnnotation(methode.getBeanType(), ErlaubtFuer.class);
    }
}
