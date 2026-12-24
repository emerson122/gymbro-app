# GymBro · Plan semanal

App personal Next.js para Honduras. La portada funciona sin cuenta en el navegador. Los datos locales se guardan en ese navegador, no en el repositorio. El servidor sincroniza un solo perfil privado de Telegram.

## Entrenar

- Ganar músculo programa 50,000 pasos y perder peso 60,000. Ambos planes incluyen dos sesiones cortas de fuerza y dos largas. El cambio afecta los días sin registro. La meta de pasos es orientativa. Marcá la caminata con un toque y pulsá Finalizado para contar el día una sola vez. Las caminatas diarias confirmadas del 29 de agosto al 21 de diciembre de 2026 cuentan como 115 días. Las fechas individuales se pueden reabrir.
- Tocá el nombre de un ejercicio para abrir instrucciones, video público externo, notas y autoevaluación. La pestaña Técnica usa tus marcas, no analiza imágenes ni diagnostica lesiones.
- El cierre del día es una declaración manual de cumplimiento. Las series y los pasos son objetivos orientativos. Una omisión por agenda el martes o jueves, sin ejercicios ni dudas marcados, se mueve al siguiente día libre si no se registró todavía. Nunca se suman dos rutinas. Si la omisión es por dolor o enfermedad se conserva el descanso.
- El historial nuevo es independiente de los registros anteriores. El peso y las meriendas siguen disponibles desde Ajustes una vez conectado.

## Telegram y Vercel

Conservá la integración GitHub de main y el proyecto Vercel existente. En producción se usan las variables privadas TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, CRON_SECRET, UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN. Nunca publiques sus valores. Rotá cualquier token divulgado usando BotFather. Si no había chat privado vinculado, definí TELEGRAM_CHAT_ID con el identificador numérico del propietario. Esta variable tiene prioridad sobre el chat guardado. No se permite que otro chat se apropie del bot con /start. APP_URL es opcional para un dominio propio.

Al compilar en producción, scripts/telegram.mjs configura la recepción de mensajes en el dominio de la app con la cabecera secreta de Telegram. Si encuentra otra integración, la deja intacta. Ajustes consulta el estado sin exponer identificadores. El botón de envío alternativo solo usa el chat del propietario y permite una solicitud cada dos minutos.

1. En el chat privado asociado enviá /vincular. Pegá el código en Ajustes de la web. Vence en 10 minutos y se consume una vez. La sesión se renueva por un año al abrir la web con una sesión válida. Cada navegador se vincula por separado. Al importar se conservan los días existentes del servidor.
2. Enviá /hoy para consultar la rutina y /semana para ver el balance. /entrene confirma manualmente el día y sus ejercicios. Volvé a cargar la página tras registrar desde otro dispositivo. /snack y /cai se conservan.
3. Vercel Cron prepara la agenda a las 02 UTC. Vercel Queues entrega los avisos para Honduras a las 22:00, 22:30, 23:00, 23:10, 23:20, 23:30, 23:35, 23:40, 23:45, 23:50 y 23:55. A medianoche se consulta el día anterior para el mensaje de ánimo. Cada envío comprueba el estado sincronizado y respeta las omisiones. El consumidor privado recibe también una prueba sin mensaje al usuario. GET /api/telegram/agenda permite verificar su recepción y preparar la agenda fija si el despliegue ocurrió después del cron. Los registros locales solo se reflejan tras vincular e importar.

## Desarrollo

Usá Node 22.18+ y npm ci, npm run dev o npm run build. Para probar la planificación ejecutá node --test tests/plan.mjs. Los videos se muestran dentro de la guía con un enlace alternativo a YouTube y pueden cambiar de disponibilidad.

## Carga diaria

Gradual e Intenso ajustan el esfuerzo según las repeticiones en reserva. La progresión separa tren superior e inferior y considera las sesiones de los últimos 35 días. Dos registros cómodos y sin dudas permiten pasar de 3 a 5 series totales, y cuatro habilitan la rutina de nivel 3. Es un criterio orientativo. Molestia leve reduce la sesión, elimina la meta de pasos y permite omitir movimientos. Descanso o /descanso cierra el día por dolor sin añadirlo al total ni trasladar la carga. Para que el bot reciba cambios de la web hace falta una sesión vinculada.
