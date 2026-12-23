# GymBro · Plan semanal

App personal Next.js para Honduras. La portada funciona sin cuenta en el navegador. Los datos locales se guardan en ese navegador, no en el repositorio. El servidor sincroniza un solo perfil privado de Telegram.

## Entrenar

- Ganar músculo programa 50,000 pasos y perder peso 60,000. Ambos planes incluyen dos sesiones cortas de fuerza y dos largas. El cambio afecta los días sin registro. Los pasos se anotan manualmente.
- Tocá el nombre de un ejercicio para abrir instrucciones, video público externo, notas y autoevaluación. La pestaña Técnica usa tus marcas, no analiza imágenes ni diagnostica lesiones.
- El cierre del día es una declaración manual de cumplimiento. Las series y los pasos son objetivos orientativos. Una omisión por agenda el martes o jueves, sin ejercicios ni dudas marcados, se mueve al siguiente día libre si no se registró todavía. Nunca se suman dos rutinas. Si la omisión es por dolor o enfermedad se conserva el descanso.
- El historial nuevo es independiente de los registros anteriores. El peso y las meriendas siguen disponibles desde Ajustes una vez conectado.

## Telegram y Vercel

Conservá la integración GitHub de main y el proyecto Vercel existente. En producción se usan las variables privadas TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, CRON_SECRET, UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN. Nunca publiques sus valores. Rotá cualquier token divulgado usando BotFather. Si no había chat privado vinculado, definí TELEGRAM_CHAT_ID con el identificador numérico del propietario. Esta variable tiene prioridad sobre el chat guardado. No se permite que otro chat se apropie del bot con /start. APP_URL es opcional para un dominio propio.

El webhook existente sigue en /api/telegram/webhook?secret=VALOR_PRIVADO. Si instalás desde cero, registralo mediante setWebhook de Telegram desde un entorno privado y comprobá getWebhookInfo. No pongás la URL con el secreto en el repositorio.

1. En el chat privado asociado enviá /vincular. Pegá el código en Ajustes de la web. Vence en 10 minutos y se consume una vez. La sesión dura 60 días. Al importar se conservan los días existentes del servidor.
2. Enviá /hoy para consultar la rutina y /semana para ver el balance. /entrene confirma manualmente el día y sus ejercicios. Volvé a cargar la página tras registrar desde otro dispositivo. /snack y /cai se conservan.
3. Vercel Cron ejecuta /api/cron/reminder a las 02 UTC en producción. En Honduras corresponde a las 20 h del día anterior, con hasta una hora de variación en Hobby. Se omiten días cerrados y se bloquean duplicados. Ajustes muestra el último envío aceptado por Telegram. Un fallo queda visible en los logs de Vercel. Los avisos antiguos de racha y nutrición ya no están programados.

## Desarrollo

Usá Node 22.18+ y npm ci, npm run dev o npm run build. Para probar la planificación ejecutá node --test tests/plan.mjs. Los videos se abren en YouTube y pueden cambiar de disponibilidad.
