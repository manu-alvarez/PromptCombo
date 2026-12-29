# ADR 0002 · Asistencia pública textual opcional
- Estado: propuesta implementada.
- Fecha: 2026-12-29.
- Conserva ADR 0001: PromptCombo no es un runtime, no instala ni ejecuta artefactos, y el generador determinista funciona offline.
- Excepción explícita: si el gateway público autoriza la app promptcombo, el usuario puede activar la verificación Turnstile y consentir el envío de una necesidad o archivo Markdown seleccionado. Si no está autorizado o falla, se conserva la opción local sin fallback.
- Las propuestas de IA se validan como objetos JSON estrictos y se muestran como texto. Aplicar una propuesta de necesidad o adjuntar una mejora a un Markdown es acción explícita. El archivo original permanece intacto y se usan validaciones del proyecto.
- No se almacenan claves, no se conecta a servicios privados ni se realizan peticiones automáticas. El build sigue siendo un HTML único.
