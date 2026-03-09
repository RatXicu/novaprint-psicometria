const fs = require('fs');
const path = require('path');

// Use JSON file as database for maximum portability (no native deps)
const DB_PATH = path.join(__dirname, '..', 'data', 'db.json');

function initDB() {
  const db = {
    users: [
      { id: 'u1', username: 'malena.admin', password: 'NovaPilot2026!', name: 'Malena', role: 'admin', planta: 'Todas', email: 'malena@novaprint.com' },
      { id: 'u2', username: 'reclutador1.cdmx', password: 'Reclu2026CDMX!', name: 'Reclutador 1 CDMX', role: 'recruiter', planta: 'NOVA CDMX', email: 'reclutador1@novaprint.com' },
      { id: 'u3', username: 'reclutador2.cdmx', password: 'Reclu2026CDMX@', name: 'Reclutador 2 CDMX', role: 'recruiter', planta: 'NOVA CDMX', email: 'reclutador2@novaprint.com' },
      { id: 'u4', username: 'dashboard.rh', password: 'RHDASH2026!', name: 'Gerencia RH', role: 'hr', planta: 'Todas', email: 'rh@novaprint.com' },
    ],
    positions: [
      // Producción / Operación — Técnico / Operador Calificado (10)
      { id:'p1', puesto:'Impresor 1T', familia:'Producción / Operación', nivel:'Técnico / Operador Calificado', planta:'NOVA CDMX' },
      { id:'p2', puesto:'Impresor 2T a 4T', familia:'Producción / Operación', nivel:'Técnico / Operador Calificado', planta:'NOVA CDMX' },
      { id:'p3', puesto:'Impresor 5T a 6T', familia:'Producción / Operación', nivel:'Técnico / Operador Calificado', planta:'NOVA CDMX' },
      { id:'p4', puesto:'Impresor 6T a 8T', familia:'Producción / Operación', nivel:'Técnico / Operador Calificado', planta:'NOVA CDMX' },
      { id:'p5', puesto:'Cortador', familia:'Producción / Operación', nivel:'Técnico / Operador Calificado', planta:'NOVA CDMX' },
      { id:'p6', puesto:'Reembobinador', familia:'Producción / Operación', nivel:'Técnico / Operador Calificado', planta:'NOVA CDMX' },
      { id:'p7', puesto:'Operador digital', familia:'Producción / Operación', nivel:'Técnico / Operador Calificado', planta:'NOVA CDMX' },
      { id:'p8', puesto:'Auxiliar de cortador', familia:'Producción / Operación', nivel:'Técnico / Operador Calificado', planta:'NOVA CDMX' },
      { id:'p9', puesto:'Auxiliar de impresora 1 a 6t', familia:'Producción / Operación', nivel:'Técnico / Operador Calificado', planta:'NOVA CDMX' },
      { id:'p10', puesto:'Operador de proyectos especiales', familia:'Producción / Operación', nivel:'Técnico / Operador Calificado', planta:'NOVA CDMX' },
      // Producción / Operación — Auxiliar / Operador (3)
      { id:'p11', puesto:'Auxiliar Rotativa 8 colores', familia:'Producción / Operación', nivel:'Auxiliar / Operador', planta:'NOVA CDMX' },
      { id:'p12', puesto:'Auxiliar de empaque', familia:'Producción / Operación', nivel:'Auxiliar / Operador', planta:'NOVA CDMX' },
      { id:'p13', puesto:'Auxiliar de residuos industriales', familia:'Producción / Operación', nivel:'Auxiliar / Operador', planta:'NOVA CDMX' },
      // Producción / Operación — Asistente (1)
      { id:'p14', puesto:'Asistente de producción', familia:'Producción / Operación', nivel:'Asistente', planta:'NOVA CDMX' },
      // Calidad / Aseguramiento — Técnico (3)
      { id:'p15', puesto:'Inspector de control de calidad', familia:'Calidad / Aseguramiento', nivel:'Técnico / Operador Calificado', planta:'NOVA CDMX' },
      { id:'p16', puesto:'Auditor de procesos', familia:'Calidad / Aseguramiento', nivel:'Técnico / Operador Calificado', planta:'NOVA CDMX' },
      { id:'p17', puesto:'Técnico de servicio postventa', familia:'Calidad / Aseguramiento', nivel:'Técnico / Operador Calificado', planta:'NOVA CDMX' },
      // Mantenimiento — Técnico (2)
      { id:'p18', puesto:'Técnico eléctrico', familia:'Mantenimiento', nivel:'Técnico / Operador Calificado', planta:'NOVA CDMX' },
      { id:'p19', puesto:'Técnico mecánico', familia:'Mantenimiento', nivel:'Técnico / Operador Calificado', planta:'NOVA CDMX' },
      // Almacén e Insumos — Auxiliar (2)
      { id:'p20', puesto:'Auxiliar de suministro', familia:'Almacén e Insumos', nivel:'Auxiliar / Operador', planta:'NOVA CDMX' },
      { id:'p21', puesto:'Auxiliar de tintas', familia:'Almacén e Insumos', nivel:'Auxiliar / Operador', planta:'NOVA CDMX' },
    ],
    // Competency profiles per Familia × Nivel
    profiles: {
      'Producción / Operación|Técnico / Operador Calificado': [
        { id:'C03', name:'Autodisciplina', dim:'Intrapersonal', weight:5 },
        { id:'C10', name:'Trabajo en equipo', dim:'Interpersonal', weight:5 },
        { id:'C19', name:'Juicio práctico', dim:'Cognitiva', weight:5 },
        { id:'C21', name:'Atención al detalle', dim:'Cognitiva', weight:5 },
        { id:'C28', name:'Seguimiento de instrucciones', dim:'Ejecución', weight:5 },
        { id:'C38', name:'Respeto por normas y políticas', dim:'Ética', weight:5 },
        { id:'C01', name:'Autocontrol emocional', dim:'Intrapersonal', weight:4 },
        { id:'C06', name:'Manejo del estrés', dim:'Intrapersonal', weight:4 },
        { id:'C16', name:'Resolución de problemas', dim:'Cognitiva', weight:4 },
        { id:'C22', name:'Orientación a resultados', dim:'Ejecución', weight:4 },
      ],
      'Producción / Operación|Auxiliar / Operador': [
        { id:'C03', name:'Autodisciplina', dim:'Intrapersonal', weight:5 },
        { id:'C10', name:'Trabajo en equipo', dim:'Interpersonal', weight:5 },
        { id:'C21', name:'Atención al detalle', dim:'Cognitiva', weight:5 },
        { id:'C28', name:'Seguimiento de instrucciones', dim:'Ejecución', weight:5 },
        { id:'C38', name:'Respeto por normas y políticas', dim:'Ética', weight:5 },
        { id:'C01', name:'Autocontrol emocional', dim:'Intrapersonal', weight:4 },
        { id:'C06', name:'Manejo del estrés', dim:'Intrapersonal', weight:4 },
        { id:'C19', name:'Juicio práctico', dim:'Cognitiva', weight:4 },
        { id:'C22', name:'Orientación a resultados', dim:'Ejecución', weight:4 },
        { id:'C24', name:'Persistencia', dim:'Ejecución', weight:4 },
      ],
      'Producción / Operación|Asistente': [
        { id:'C03', name:'Autodisciplina', dim:'Intrapersonal', weight:5 },
        { id:'C10', name:'Trabajo en equipo', dim:'Interpersonal', weight:5 },
        { id:'C21', name:'Atención al detalle', dim:'Cognitiva', weight:5 },
        { id:'C28', name:'Seguimiento de instrucciones', dim:'Ejecución', weight:5 },
        { id:'C38', name:'Respeto por normas y políticas', dim:'Ética', weight:5 },
        { id:'C01', name:'Autocontrol emocional', dim:'Intrapersonal', weight:4 },
        { id:'C06', name:'Manejo del estrés', dim:'Intrapersonal', weight:4 },
        { id:'C19', name:'Juicio práctico', dim:'Cognitiva', weight:4 },
        { id:'C22', name:'Orientación a resultados', dim:'Ejecución', weight:4 },
        { id:'C24', name:'Persistencia', dim:'Ejecución', weight:4 },
      ],
      'Calidad / Aseguramiento|Técnico / Operador Calificado': [
        { id:'C03', name:'Autodisciplina', dim:'Intrapersonal', weight:5 },
        { id:'C15', name:'Pensamiento crítico', dim:'Cognitiva', weight:5 },
        { id:'C16', name:'Resolución de problemas', dim:'Cognitiva', weight:5 },
        { id:'C19', name:'Juicio práctico', dim:'Cognitiva', weight:5 },
        { id:'C21', name:'Atención al detalle', dim:'Cognitiva', weight:5 },
        { id:'C28', name:'Seguimiento de instrucciones', dim:'Ejecución', weight:5 },
        { id:'C35', name:'Honestidad / Transparencia', dim:'Ética', weight:5 },
        { id:'C37', name:'Confiabilidad', dim:'Ética', weight:5 },
        { id:'C38', name:'Respeto por normas y políticas', dim:'Ética', weight:5 },
        { id:'C09', name:'Comunicación asertiva', dim:'Interpersonal', weight:4 },
      ],
      'Mantenimiento|Técnico / Operador Calificado': [
        { id:'C16', name:'Resolución de problemas', dim:'Cognitiva', weight:5 },
        { id:'C19', name:'Juicio práctico', dim:'Cognitiva', weight:5 },
        { id:'C21', name:'Atención al detalle', dim:'Cognitiva', weight:5 },
        { id:'C25', name:'Sentido de urgencia', dim:'Ejecución', weight:5 },
        { id:'C28', name:'Seguimiento de instrucciones', dim:'Ejecución', weight:5 },
        { id:'C02', name:'Tolerancia a la frustración', dim:'Intrapersonal', weight:4 },
        { id:'C03', name:'Autodisciplina', dim:'Intrapersonal', weight:4 },
        { id:'C06', name:'Manejo del estrés', dim:'Intrapersonal', weight:4 },
        { id:'C10', name:'Trabajo en equipo', dim:'Interpersonal', weight:4 },
        { id:'C15', name:'Pensamiento crítico', dim:'Cognitiva', weight:4 },
      ],
      'Almacén e Insumos|Auxiliar / Operador': [
        { id:'C03', name:'Autodisciplina', dim:'Intrapersonal', weight:5 },
        { id:'C10', name:'Trabajo en equipo', dim:'Interpersonal', weight:5 },
        { id:'C21', name:'Atención al detalle', dim:'Cognitiva', weight:5 },
        { id:'C26', name:'Organización y planeación', dim:'Ejecución', weight:5 },
        { id:'C28', name:'Seguimiento de instrucciones', dim:'Ejecución', weight:5 },
        { id:'C35', name:'Honestidad / Transparencia', dim:'Ética', weight:5 },
        { id:'C37', name:'Confiabilidad', dim:'Ética', weight:5 },
        { id:'C38', name:'Respeto por normas y políticas', dim:'Ética', weight:5 },
        { id:'C19', name:'Juicio práctico', dim:'Cognitiva', weight:4 },
        { id:'C22', name:'Orientación a resultados', dim:'Ejecución', weight:4 },
      ],
    },
    // Test items
    mfc: [
      { id:'MFC-01', a:{t:'Me mantengo tranquilo incluso cuando un compañero reacciona con enojo hacia mí.',c:'C01'}, b:{t:'Cuando noto un error pequeño en un producto, lo reporto de inmediato.',c:'C21'}, c:{t:'Si hay un problema en la línea, intento resolverlo antes de que me lo pidan.',c:'C23'} },
      { id:'MFC-02', a:{t:'Prefiero seguir un procedimiento paso a paso aunque crea que hay una forma más rápida.',c:'C38'}, b:{t:'Me ofrezco a explicar procesos a compañeros nuevos aunque nadie me lo pida.',c:'C31'}, c:{t:'Cuando tengo varias tareas pendientes, las organizo por prioridad antes de empezar.',c:'C26'} },
      { id:'MFC-03', a:{t:'Si mi supervisor me da retroalimentación negativa, la tomo como oportunidad de mejora.',c:'C07'}, b:{t:'Cuando trabajo en equipo, me aseguro de que todos participen.',c:'C10'}, c:{t:'Me gusta proponer ideas diferentes para mejorar cómo hacemos las cosas.',c:'C18'} },
      { id:'MFC-04', a:{t:'Reconozco abiertamente cuando cometo un error en el trabajo.',c:'C35'}, b:{t:'Me resulta fácil entender por qué un compañero está molesto o preocupado.',c:'C08'}, c:{t:'Cuando hay un plazo ajustado, aumento mi ritmo sin que me lo recuerden.',c:'C25'} },
      { id:'MFC-05', a:{t:'Me siento seguro de mis habilidades para hacer bien mi trabajo.',c:'C05'}, b:{t:'Cuando alguien no cumple un acuerdo, lo abordo directamente con respeto.',c:'C09'}, c:{t:'Puedo trabajar muchas horas bajo presión sin que baje mi rendimiento.',c:'C06'} },
      { id:'MFC-06', a:{t:'Me comprometo con las metas de la empresa como si fueran las mías.',c:'C36'}, b:{t:'Ante un problema técnico, analizo las posibles causas antes de actuar.',c:'C16'}, c:{t:'Cuando cambian las prioridades, me ajusto sin quejarme.',c:'C27'} },
      { id:'MFC-07', a:{t:'Cumplo mis tareas a tiempo incluso cuando nadie me está supervisando.',c:'C03'}, b:{t:'Puedo convencer a otros de seguir un plan sin imponerme.',c:'C13'}, c:{t:'Veo cómo lo que hago en mi puesto impacta el resultado final del producto.',c:'C17'} },
      { id:'MFC-08', a:{t:'Cuando hay conflicto entre compañeros, trato de mediar para encontrar solución.',c:'C12'}, b:{t:'Me preocupo por que el cliente reciba exactamente lo que pidió.',c:'C14'}, c:{t:'Busco siempre superar los objetivos que me ponen, no solo cumplirlos.',c:'C22'} },
      { id:'MFC-09', a:{t:'Cuando me frustro con un problema, me detengo y respiro antes de reaccionar.',c:'C01'}, b:{t:'Me siento orgulloso de trabajar aquí y lo demuestro.',c:'C39'}, c:{t:'Si me dan una instrucción, la sigo fielmente aunque no entienda la razón.',c:'C28'} },
      { id:'MFC-10', a:{t:'Puedo identificar mis propias fortalezas y debilidades con honestidad.',c:'C04'}, b:{t:'Cuando un proceso falla repetidamente, propongo cambiar el método.',c:'C16'}, c:{t:'Asumo las consecuencias de mis errores sin culpar a otros.',c:'C40'} },
      { id:'MFC-11', a:{t:'Sigo intentando hasta lograr el resultado aunque las cosas se pongan difíciles.',c:'C24'}, b:{t:'Explico mis ideas con claridad para que otros las entiendan fácilmente.',c:'C09'}, c:{t:'Me adapto rápido cuando me cambian de máquina o de proceso.',c:'C27'} },
      { id:'MFC-12', a:{t:'Si alguien del equipo está batallando, me acerco a ayudar sin que me lo pidan.',c:'C10'}, b:{t:'Reviso dos veces mi trabajo antes de declararlo terminado.',c:'C21'}, c:{t:'Me gusta hacer las cosas de manera que generen confianza en los demás.',c:'C37'} },
      { id:'MFC-13', a:{t:'Soy capaz de mantener buen ánimo durante una jornada pesada.',c:'C02'}, b:{t:'Encuentro soluciones prácticas basándome en experiencias anteriores.',c:'C19'}, c:{t:'Si el jefe me asigna una tarea extra, la acepto y la integro a mi plan.',c:'C28'} },
      { id:'MFC-14', a:{t:'Noto cuando un compañero está pasando un mal momento y le muestro apoyo.',c:'C11'}, b:{t:'Me gusta que mi área esté limpia, organizada y en orden.',c:'C26'}, c:{t:'Me siento capaz de tomar decisiones rápidas cuando hay que actuar ya.',c:'C20'} },
      { id:'MFC-15', a:{t:'Considero el impacto de mis acciones en las personas a mi alrededor.',c:'C34'}, b:{t:'Cuando recibo una queja, la uso para mejorar mi desempeño.',c:'C07'}, c:{t:'Siempre busco la forma más eficiente de completar una tarea.',c:'C22'} },
      { id:'MFC-16', a:{t:'Me resulta fácil guiar a otros cuando hay que coordinar una tarea.',c:'C29'}, b:{t:'Me mantengo firme en mis metas aunque aparezcan obstáculos.',c:'C24'}, c:{t:'Verifico que los materiales cumplan las especificaciones antes de usarlos.',c:'C21'} },
      { id:'MFC-17', a:{t:'Puedo delegar tareas y confiar en que mi equipo las completará.',c:'C30'}, b:{t:'Cuando algo no va bien en el equipo, soy de los primeros en dar la voz.',c:'C35'}, c:{t:'Evalúo la situación completa antes de decidir, no solo lo inmediato.',c:'C15'} },
      { id:'MFC-18', a:{t:'Cuando hay mucho trabajo, priorizo lo urgente sin descuidar lo importante.',c:'C25'}, b:{t:'Tengo claro hacia dónde quiero que avance mi equipo o mi área.',c:'C32'}, c:{t:'Me aseguro de que cada persona tenga lo que necesita para hacer bien su trabajo.',c:'C33'} },
      { id:'MFC-19', a:{t:'Mantengo una actitud positiva aunque el entorno sea complicado.',c:'C05'}, b:{t:'Me esfuerzo por entender el punto de vista de los demás antes de opinar.',c:'C08'}, c:{t:'Sigo las reglas de seguridad industrial siempre, aunque nadie esté viendo.',c:'C38'} },
      { id:'MFC-20', a:{t:'Busco oportunidades de aprender nuevas habilidades por mi cuenta.',c:'C23'}, b:{t:'Cuando alguien está enojado conmigo, manejo la situación sin escalar el conflicto.',c:'C01'}, c:{t:'Me aseguro de entregar lo que prometo, en el plazo que acordé.',c:'C37'} },
      { id:'MFC-21', a:{t:'Ante un problema nuevo, pienso en varias alternativas antes de elegir una.',c:'C15'}, b:{t:'Explico a mi equipo el porqué de las tareas, no solo el qué.',c:'C31'}, c:{t:'Registro y organizo la información de mi área para que cualquiera la encuentre.',c:'C26'} },
      { id:'MFC-22', a:{t:'Puedo trabajar con personas muy diferentes a mí sin que afecte mi desempeño.',c:'C11'}, b:{t:'Cuando el cliente tiene una urgencia, ajusto mis prioridades para atenderlo.',c:'C14'}, c:{t:'Si algo sale mal por mi causa, lo reconozco y busco cómo corregirlo.',c:'C40'} },
      { id:'MFC-23', a:{t:'Cuando hay un desacuerdo, busco una solución donde ambas partes ganen.',c:'C12'}, b:{t:'Me mantengo enfocado en la meta aunque el proceso sea largo o tedioso.',c:'C24'}, c:{t:'Cuido los materiales y herramientas como si fueran míos.',c:'C36'} },
      { id:'MFC-24', a:{t:'Sé mantener la calma cuando hay una urgencia en la producción.',c:'C06'}, b:{t:'Pienso en el largo plazo cuando tomo decisiones, no solo en lo inmediato.',c:'C32'}, c:{t:'Cuando tengo que persuadir a alguien, uso argumentos y datos, no presión.',c:'C13'} },
    ],
    sjt: [
      { id:'SJT-01', comps:'C21,C35,C38', scenario:'Estás operando la impresora y notas que los últimos 200 metros de material tienen un tono de color ligeramente diferente al estándar aprobado. El pedido es urgente y el cliente lo necesita hoy. Tu supervisor no está en planta en este momento.', opts:['Detengo la máquina, separo el material afectado y llamo a calidad para que revise antes de continuar.','Continúo imprimiendo porque la diferencia es mínima y el pedido es urgente.','Ajusto los parámetros de la máquina para corregir el tono y sigo imprimiendo sin reportar los 200m anteriores.','Espero a que regrese mi supervisor para que él decida qué hacer.'], ideal:[0,3,2,1] },
      { id:'SJT-02', comps:'C10,C12,C09', scenario:'Un compañero de tu turno está descargando su frustración contigo porque siente que le asignaron más trabajo. Está alzando la voz frente a otros compañeros.', opts:['Le pido con calma que platiquemos aparte y le pregunto qué le molesta para buscar una solución juntos.','Le digo que no es mi culpa y que hable con el supervisor si tiene un problema.','Lo ignoro y sigo trabajando; no quiero meterme en problemas.','Le explico que entiendo su molestia y le sugiero que entre los dos hablemos con el supervisor para redistribuir la carga.'], ideal:[0,2,3,1] },
      { id:'SJT-03', comps:'C20,C25,C16', scenario:'Se descompone una rebobinadora a mitad del turno y hay 3 pedidos programados para hoy. El técnico de mantenimiento tardará al menos 2 horas en llegar. Tú eres el coordinador del turno.', opts:['Redistribuyo los pedidos entre las otras máquinas disponibles, priorizando el de fecha más cercana, y aviso al planeador del retraso.','Espero al técnico porque no quiero arriesgar la calidad moviendo pedidos a máquinas no asignadas.','Intento reparar la máquina yo mismo para no perder tiempo.','Llamo al planeador, le explico la situación, y le pido que reprograme los pedidos afectados mientras informo al gerente.'], ideal:[0,2,3,1] },
      { id:'SJT-04', comps:'C03,C28,C38', scenario:'Tu compañero del turno anterior dejó la máquina sin limpiar y sin llenar la bitácora de turno. Tienes prisa porque hay un pedido urgente que arrancar.', opts:['Limpio la máquina y lleno la bitácora del turno anterior con lo que puedo, y después hablo con mi compañero directamente.','Arranco la producción sin limpiar la máquina para no perder tiempo; la limpio después.','Reporto la situación al supervisor antes de hacer cualquier cosa.','Limpio la máquina y lleno mi propia bitácora, pero dejo en blanco la del turno anterior y notifico al supervisor.'], ideal:[1,3,2,0] },
      { id:'SJT-05', comps:'C14,C09,C40', scenario:'Un cliente llama furioso porque recibió un pedido con etiquetas invertidas. Tú procesaste ese pedido. Estás en el área de facturación y logística.', opts:['Escucho al cliente con atención, me disculpo, verifico en el sistema qué pasó y le propongo una solución con tiempos concretos.','Transfiero la llamada al coordinador de calidad porque es un tema técnico.','Le explico al cliente que el error pudo ser de producción, no de mi área.','Me disculpo con el cliente, tomo nota del reclamo, y coordino internamente con calidad y producción para dar una respuesta antes de que termine el día.'], ideal:[0,2,3,1] },
      { id:'SJT-06', comps:'C29,C33,C31', scenario:'Acabas de ser promovido a jefe de producción. Dos operadores experimentados se resisten a seguir un nuevo procedimiento de limpieza que implementó calidad. Dicen que "el método anterior funcionaba bien".', opts:['Les explico las razones detrás del cambio, les muestro los datos que lo respaldan, y les pido que lo prueben durante una semana.','Les ordeno seguir el nuevo procedimiento porque es una instrucción de la empresa.','Les doy la razón para mantener la armonía y hablo con calidad para buscar un punto medio.','Les ofrezco capacitación adicional sobre el nuevo procedimiento y les pido retroalimentación después de aplicarlo.'], ideal:[0,3,2,1] },
      { id:'SJT-07', comps:'C35,C40,C37', scenario:'Al hacer el conteo de inventario, notas que faltan 5 rollos de material que deberían estar registrados. Nadie más se ha dado cuenta.', opts:['Reporto el faltante al coordinador de almacén de inmediato y documento la discrepancia.','Reviso si hubo algún movimiento no registrado antes de reportar, para dar información completa.','Asumo que fue un error de registro y ajusto el inventario en el sistema.','Espero al siguiente conteo para ver si se corrige solo.'], ideal:[1,0,2,3] },
      { id:'SJT-08', comps:'C06,C22,C27', scenario:'Es viernes a las 5pm, tu turno termina a las 6pm, y acaban de ingresar un pedido urgente que requiere cambiar el setup completo de la impresora. Normalmente este cambio toma 2 horas.', opts:['Inicio el cambio de setup y avanzo lo más posible, dejando documentado el avance para que el turno siguiente continúe.','Le digo al supervisor que no hay tiempo suficiente y que es mejor empezar el lunes temprano.','Hago el cambio completo aunque implique quedarme después de mi hora de salida, para que el pedido avance.','Empiezo a preparar los materiales y herramientas necesarias para que el siguiente turno pueda hacer el cambio más rápido.'], ideal:[0,3,1,2] },
      { id:'SJT-09', comps:'C17,C23,C18', scenario:'Has notado que en los últimos 3 meses, el desperdicio de tinta ha aumentado un 15% en tu máquina. Nadie te ha pedido que investigues.', opts:['Registro los datos de desperdicio por turno durante una semana para identificar el patrón, y preparo un reporte con mi análisis para presentarlo al coordinador.','Le comento al coordinador que noté el aumento y le pregunto si quiere que investigue.','Ajusto la configuración de mi máquina basándome en lo que creo que está causando el problema.','Sigo trabajando normal; si fuera un problema grave, calidad o mantenimiento ya lo habrían detectado.'], ideal:[0,1,2,3] },
      { id:'SJT-10', comps:'C08,C11,C34', scenario:'Un empleado de tu equipo ha bajado su rendimiento las últimas semanas. Otros compañeros se están quejando porque tienen que cubrir su carga. Tú eres su coordinador.', opts:['Hablo en privado con el empleado para entender si hay algo personal o laboral que esté afectando su desempeño, y juntos definimos un plan.','Le aplico la política de productividad y le doy una advertencia formal.','Redistribuyo temporalmente la carga del equipo mientras observo si la situación mejora sola.','Hablo primero con el empleado para entender la situación, y después con el equipo para comunicar que estoy al tanto y trabajando en ello.'], ideal:[1,3,2,0] },
    ],
    iat: [
      { id:'IAT-A', comp:'C10', catPos:'TRABAJO EN EQUIPO', catNeg:'TRABAJO INDIVIDUAL', pos:['Colaborar','Compartir','Apoyar','Juntos','Equipo','Cooperar','Sumar','Grupo'], neg:['Solo','Competir','Mío','Individual','Separado','Exclusivo','Aislado','Independiente'] },
      { id:'IAT-B', comp:'C35', catPos:'HONESTIDAD', catNeg:'DESHONESTIDAD', pos:['Verdad','Transparente','Íntegro','Sincero','Claro','Directo','Leal','Honrado'], neg:['Mentira','Ocultar','Engaño','Trampa','Fraude','Falso','Encubrir','Disimular'] },
      { id:'IAT-C', comp:'C38', catPos:'CUMPLIR REGLAS', catNeg:'ROMPER REGLAS', pos:['Procedimiento','Norma','Protocolo','Seguridad','Orden','Estándar','Cumplir','Política'], neg:['Atajo','Saltarse','Ignorar','Improvisar','Evadir','Violar','Omitir','Brincar'] },
      { id:'IAT-D', comp:'C29', catPos:'LIDERAR', catNeg:'SEGUIR', pos:['Guiar','Decidir','Dirigir','Motivar','Responsable','Visión','Inspirar','Influir'], neg:['Obedecer','Esperar','Pasivo','Observar','Seguir','Recibir','Depender','Acatar'] },
      { id:'IAT-E', comp:'C16', catPos:'RESOLVER', catNeg:'EVITAR', pos:['Analizar','Solucionar','Enfrentar','Diagnosticar','Reparar','Arreglar','Investigar','Corregir'], neg:['Postergar','Ignorar','Evadir','Delegar','Negar','Aplazar','Esconder','Minimizar'] },
    ],
    likert: [
      { id:'LIK-01', comp:'C03', type:'sustantivo', text:'Cumplo mis horarios y compromisos aunque nadie me lo esté checando.' },
      { id:'LIK-02', comp:'C10', type:'sustantivo', text:'Disfruto más lograr resultados cuando es un esfuerzo en equipo.' },
      { id:'LIK-03', comp:'C22', type:'sustantivo', text:'Me siento satisfecho cuando supero las metas que me asignan.' },
      { id:'LIK-04', comp:'C07', type:'sustantivo', text:'Cuando algo sale mal, me recupero rápido y busco cómo seguir adelante.' },
      { id:'LIK-05', comp:'C39', type:'sustantivo', text:'Me siento orgulloso de la empresa donde trabajo.' },
      { id:'LIK-06', comp:'C27', type:'sustantivo', text:'Me adapto con facilidad cuando cambian las formas de trabajar.' },
      { id:'LIK-07', comp:'C06', type:'sustantivo', text:'Puedo mantener mi concentración aunque haya mucha presión.' },
      { id:'LIK-08', comp:'C37', type:'sustantivo', text:'Las personas que me conocen dirían que siempre cumplo lo que prometo.' },
      { id:'LIK-09', comp:'C24', type:'sustantivo', text:'Cuando algo se pone difícil, sigo intentando hasta lograrlo.' },
      { id:'LIK-10', comp:'C14', type:'sustantivo', text:'Me motiva saber que mi trabajo ayuda a que otros hagan bien el suyo.' },
      { id:'LIK-11', comp:'C36', type:'sustantivo', text:'Los valores de esta empresa se alinean con los míos.' },
      { id:'LIK-12', comp:'C40', type:'sustantivo', text:'Cuando cometo un error, lo reconozco sin buscar pretextos.' },
      { id:'LIK-13', comp:'C23', type:'sustantivo', text:'Frecuentemente propongo ideas o mejoras sin que me lo soliciten.' },
      { id:'LIK-14', comp:'C02', type:'sustantivo', text:'Mantengo la motivación aunque los resultados tarden en llegar.' },
      { id:'LIK-15', comp:'C26', type:'sustantivo', text:'Organizo mi área de trabajo y mis pendientes al inicio de cada turno.' },
      { id:'LIK-16', comp:'C05', type:'sustantivo', text:'Confío en que tengo las habilidades necesarias para mi puesto.' },
      { id:'LIK-17', comp:'C34', type:'sustantivo', text:'Asumo responsabilidad por los resultados de mi equipo, buenos o malos.' },
      { id:'LIK-18', comp:'C04', type:'sustantivo', text:'Conozco bien cuáles son mis puntos fuertes y mis áreas de mejora.' },
      { id:'LIK-19', comp:'C19', type:'sustantivo', text:'Uso mi experiencia acumulada para tomar decisiones prácticas y rápidas.' },
      { id:'LIK-20', comp:'C25', type:'sustantivo', text:'Cuando hay algo urgente, lo atiendo de inmediato sin que me lo recuerden.' },
      { id:'LIK-21', comp:'C03', type:'duplicado', pair:'LIK-01', text:'Soy constante en mis responsabilidades aunque no haya supervisión directa.' },
      { id:'LIK-22', comp:'C22', type:'duplicado', pair:'LIK-03', text:'Me impulsa a dar más cuando veo que estoy cerca de alcanzar un objetivo.' },
      { id:'LIK-23', comp:'C07', type:'duplicado', pair:'LIK-04', text:'Los fracasos me desaniman muy poco; prefiero enfocarme en lo que sigue.' },
      { id:'LIK-24', comp:'C37', type:'duplicado', pair:'LIK-08', text:'Si digo que voy a hacer algo, lo hago.' },
      { id:'LIK-25', comp:'C40', type:'duplicado', pair:'LIK-12', text:'Asumo las consecuencias de mis decisiones sin desviar la responsabilidad.' },
      { id:'LIK-26', comp:'DS', type:'ds', text:'Nunca he sentido envidia por el éxito de un compañero de trabajo.' },
      { id:'LIK-27', comp:'DS', type:'ds', text:'Siempre trato a todos exactamente igual sin importar la situación.' },
      { id:'LIK-28', comp:'DS', type:'ds', text:'Nunca he llegado tarde a ningún compromiso en mi vida.' },
      { id:'LIK-29', comp:'DS', type:'ds', text:'Jamás he hablado mal de un jefe o compañero a sus espaldas.' },
      { id:'LIK-30', comp:'DS', type:'ds', text:'Nunca me he sentido tentado a tomar un atajo que viole un procedimiento.' },
    ],
    scoring: {
      weights: { mfc: 0.30, sjt: 0.35, iat: 0.15, likert: 0.20 },
      thresholds: { ds_alert: 4.2, ici_alert: 0.50, icc_invalid: 0.40, sjt_min_time: 15, sjt_max_time: 300 },
      bands: [
        { min: 80, max: 100, label: 'Fit Excelente', action: 'Avanzar a oferta', color: 'green' },
        { min: 65, max: 79, label: 'Fit Adecuado', action: 'Entrevista conductual enfocada', color: 'amber' },
        { min: 50, max: 64, label: 'Fit Parcial', action: 'Solo si no hay mejores candidatos', color: 'orange' },
        { min: 0, max: 49, label: 'Fit Bajo', action: 'No avanzar', color: 'red' },
      ]
    },
    evaluations: [],
    responses: [],
  };
  
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
  console.log(`✓ Base de datos inicializada: ${DB_PATH}`);
  console.log(`  ${db.users.length} usuarios`);
  console.log(`  ${db.positions.length} puestos`);
  console.log(`  ${Object.keys(db.profiles).length} perfiles de competencias`);
  console.log(`  ${db.mfc.length} triadas MFC`);
  console.log(`  ${db.sjt.length} escenarios SJT`);
  console.log(`  ${db.iat.length} bloques IAT`);
  console.log(`  ${db.likert.length} reactivos Likert`);
  return db;
}

function loadDB() {
  if (!fs.existsSync(DB_PATH)) return initDB();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function saveDB(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

module.exports = { initDB, loadDB, saveDB, DB_PATH };
