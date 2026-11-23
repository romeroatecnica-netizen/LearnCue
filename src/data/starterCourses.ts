import { SupportedLang } from '../config/seo';
import { StudyGoal } from '../types/study';

export interface StarterCourseSpec {
  id: string;
  category: string;
  recommendedGoal: StudyGoal;
  title: Record<'en' | 'es', string>;
  summary: Record<'en' | 'es', string>;
  content: Record<'en' | 'es', string>;
}

export const STARTER_COURSES: StarterCourseSpec[] = [
  {
    id: 'starter_memory_science',
    category: 'Cognitive Science',
    recommendedGoal: 'exam',
    title: {
      en: 'Active Recall & Spaced Repetition Science',
      es: 'Ciencia del Recuerdo Activo y Repetición Espaciada',
    },
    summary: {
      en: 'Retrieval practice, forgetting curves, interleaving, and desirable difficulties.',
      es: 'Práctica de recuperación, curva del olvido, intercalado y dificultad deseable.',
    },
    content: {
      en: `# 1. The Testing Effect and Retrieval Practice
Active recall refers to the cognitive process of retrieving target information from long-term memory without looking at the source cues. Empirical studies by Roediger and Karpicke demonstrate that retrieval practice produces roughly 50 percent greater long-term retention after one week compared to repeated passive reading. When learners struggle slightly to reconstruct a concept, synaptic consolidation strengthens the neural pathway and increases subsequent retrieval speed.

# 2. The Forgetting Curve and Spaced Repetition
Hermann Ebbinghaus modeled the exponential decay of memory over time when no review occurs, showing that nearly 70 percent of unreviewed details fade within 48 hours. Spaced repetition counters this decay by scheduling reviews at expanding intervals—such as 1 day, 3 days, 7 days, and 21 days—right before recall probability falls below threshold.

# 3. Interleaving and Desirable Difficulties
Interleaving mixes related problem types or concepts within a single study session rather than blocking one topic endlessly. Although blocked practice feels fluent in the moment, interleaving forces the brain to discriminate between underlying rules and improves transfer on unfamiliar exam questions.`,
      es: `# 1. El efecto de prueba y la práctica de recuperación
El recuerdo activo es el proceso cognitivo de recuperar información de la memoria a largo plazo sin consultar pistas externas. Los estudios de Roediger y Karpicke demuestran que practicar la recuperación genera cerca de un 50 por ciento más de retención tras una semana frente a la relectura pasiva. Ese esfuerzo controlado fortalece la consolidación sináptica y acelera el acceso futuro al concepto.

# 2. La curva del olvido y la repetición espaciada
Hermann Ebbinghaus describió la caída exponencial del recuerdo cuando no existe repaso, observando que casi el 70 por ciento de los detalles no revisados se desvanecen en 48 horas. La repetición espaciada contrarresta este deterioro programando repasos en intervalos crecientes de 1, 3, 7 y 21 días justo antes de que el recuerdo decaiga.

# 3. Intercalado y dificultades deseables
El intercalado alterna distintos tipos de problemas o temas en una misma sesión en lugar de repetir en bloque una sola regla. Aunque el estudio en bloque parece más cómodo, el intercalado entrena la discriminación entre conceptos y mejora el rendimiento en exámenes reales.`,
    },
  },
  {
    id: 'starter_rhetoric_speech',
    category: 'Oratory & Speeches',
    recommendedGoal: 'verbatim',
    title: {
      en: 'Gettysburg Address & Classical Rhetoric Structure',
      es: 'Oratoria Clásica y Fragmento del Discurso de Gettysburg',
    },
    summary: {
      en: 'Anaphora, tricolon cadence, and verbatim rhythmic chunking for speakers.',
      es: 'Anáfora, tricolon rítmico y memorización literal por bloques para oradores.',
    },
    content: {
      en: `Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal.

Now we are engaged in a great civil war, testing whether that nation, or any nation so conceived and so dedicated, can long endure. We are met on a great battle-field of that war.

We have come to dedicate a portion of that field, as a final resting place for those who here gave their lives that that nation might live. It is altogether fitting and proper that we should do this.

But, in a larger sense, we can not dedicate—we can not consecrate—we can not hallow—this ground. The brave men, living and dead, who struggled here, have consecrated it, far above our poor power to add or detract.`,
      es: `Hace ochenta y siete años, nuestros padres hicieron nacer en este continente una nueva nación, concebida en la libertad y consagrada al principio de que todas las personas nacen iguales.

Ahora estamos inmersos en una gran contienda que pone a prueba si esa nación, o cualquier nación así concebida y consagrada, puede perdurar largo tiempo en la historia.

Hemos acudido a dedicar una porción de este campo como lugar de descanso final para quienes entregaron su vida para que la nación pudiera vivir. Es enteramente justo y apropiado que hagamos esto.

Pero en un sentido más amplio, no podemos dedicar, no podemos consagrar, no podemos santificar esta tierra. Quienes lucharon aquí ya la han consagrado mucho más allá de nuestro modesto poder para añadir o restar valor.`,
    },
  },
  {
    id: 'starter_critical_debate',
    category: 'Critical Thinking',
    recommendedGoal: 'debate',
    title: {
      en: 'Logical Fallacies & Evidence-Based Debate',
      es: 'Falacias Lógicas y Argumentación Basada en Evidencia',
    },
    summary: {
      en: 'Strawman vs. steelman, causal evidence, burden of proof, and structured rebuttals.',
      es: 'Hombre de paja frente a hombre de acero, carga de la prueba y refutación estructurada.',
    },
    content: {
      en: `# 1. The Burden of Proof and Falsifiability
In formal debate, the burden of proof rests on the speaker advancing an affirmative claim rather than on the opponent to prove a negative. An empirical claim requires falsifiable criteria—observable evidence that could demonstrate the claim false if it were untrue. Assertions framed without testable evidence remain speculation rather than sound argumentation.

# 2. Strawman Distortion versus Steelman Reconstruction
A strawman fallacy weakens an opponent's position into an exaggerated caricature before attacking it, which undermines debate credibility. Conversely, steelmanning reconstructs the strongest, most charitable version of the opposing thesis before presenting counter-evidence, proving that your rebuttal holds even against the best case.

# 3. Correlation, Causation, and Confounding Variables
Observed correlation between two variables never establishes direct causation on its own because confounding factors or reverse causality may explain both trends. Rigorous policy arguments isolate mechanisms, cite controlled comparisons, and quantify effect sizes before recommending systemic action.`,
      es: `# 1. Carga de la prueba y falsabilidad
En el debate formal, la carga de la prueba recae sobre quien formula una afirmación positiva y no sobre quien la cuestiona. Todo argumento empírico requiere criterios falsables, es decir, evidencia observable que permitiría refutarlo si fuera falso. Las afirmaciones sin respaldo verificable constituyen conjeturas y no argumentos sólidos.

# 2. Falacia del hombre de paja frente al principio de acero
La falacia del hombre de paja distorsiona la postura rival convirtiéndola en una caricatura fácil de atacar, lo que resta rigor al debate. Por el contrario, el principio de acero reconstruye la versión más sólida de la tesis opuesta antes de presentar evidencia en contra.

# 3. Correlación, causalidad y variables de confusión
Una correlación observada entre dos fenómenos no demuestra causalidad directa por sí sola, pues pueden existir variables ocultas o causalidad inversa. La argumentación rigurosa aísla mecanismos causales y cuantifica el tamaño del efecto antes de proponer medidas.`,
    },
  },
  {
    id: 'starter_microeconomics',
    category: 'Economics',
    recommendedGoal: 'test',
    title: {
      en: 'Microeconomics: Supply, Demand & Price Elasticity',
      es: 'Microeconomía: Oferta, Demanda y Elasticidad Precio',
    },
    summary: {
      en: 'Market equilibrium, elasticity thresholds, consumer surplus, and deadweight loss.',
      es: 'Equilibrio de mercado, umbrales de elasticidad, excedente y pérdida irrecuperable.',
    },
    content: {
      en: `# 1. Market Equilibrium and Price Signals
Market equilibrium occurs at the price where quantity demanded equals quantity supplied, clearing the market with zero persistent shortage or surplus. When a price ceiling is imposed strictly below equilibrium, quantity demanded exceeds quantity supplied and creates a chronic shortage. Conversely, a binding price floor above equilibrium generates excess supply.

# 2. Price Elasticity of Demand
Price elasticity of demand measures the percentage change in quantity demanded divided by the percentage change in price. When absolute elasticity exceeds 1.0, demand is elastic, meaning consumers respond strongly to price shifts and raising prices decreases total revenue. When elasticity is below 1.0, demand is inelastic, often observed in essential medications with few substitutes.

# 3. Consumer Surplus and Deadweight Loss
Consumer surplus represents the difference between the maximum price buyers are willing to pay and the market price actually paid. Distortionary taxes or quotas reduce mutually beneficial trades and create deadweight loss, representing total surplus lost to society.`,
      es: `# 1. Equilibrio de mercado y señales de precio
El equilibrio de mercado se alcanza al precio en el que la cantidad demandada iguala a la cantidad ofrecida, vaciando el mercado sin escasez ni excedentes persistentes. Si se fija un precio máximo por debajo del equilibrio, la demanda supera a la oferta y surge escasez crónica. Un precio mínimo vinculante por encima del equilibrio genera exceso de oferta.

# 2. Elasticidad precio de la demanda
La elasticidad precio mide el cambio porcentual de la cantidad demandada dividido por el cambio porcentual del precio. Cuando la elasticidad supera 1.0 en valor absoluto, la demanda es elástica y subir el precio reduce el ingreso total. Si es menor que 1.0, la demanda es inelástica, habitual en bienes esenciales sin sustitutos cercanos.

# 3. Excedente del consumidor y pérdida irrecuperable
El excedente del consumidor es la diferencia entre la disposición máxima a pagar y el precio de mercado pagado. Los impuestos distorsivos reducen intercambios beneficiosos y provocan una pérdida irrecuperable de eficiencia.`,
    },
  },
  {
    id: 'starter_first_aid',
    category: 'Medical & Safety',
    recommendedGoal: 'test',
    title: {
      en: 'Emergency First Aid: ABCDE Triage & CPR Protocol',
      es: 'Primeros Auxilios: Protocolo ABCDE y Reanimación RCP',
    },
    summary: {
      en: 'Compression rates (100–120 bpm), airway checks, and trauma triage order.',
      es: 'Ritmo de compresiones (100-120 lpm), vía aérea y orden de valoración ABCDE.',
    },
    content: {
      en: `# 1. Scene Safety and Primary ABCDE Assessment
Before approaching any casualty, responders verify scene safety to prevent secondary injuries. The structured ABCDE survey prioritizes immediate life threats in strict order: Airway with cervical protection, Breathing rate and symmetry, Circulation and hemorrhage control, Disability neurological status using AVPU, and Exposure to inspect hidden trauma while preventing hypothermia.

# 2. High-Quality Adult CPR Standards
When an unresponsive adult shows no normal breathing, immediate cardiopulmonary resuscitation maintains cerebral perfusion. Rescuers deliver chest compressions at a rate of 100 to 120 compressions per minute and a depth of 5 to 6 centimeters at the center of the sternum, allowing full chest recoil after every compression and minimizing interruptions under 10 seconds.

# 3. Automated External Defibrillator Integration
Early defibrillation within 3 to 5 minutes dramatically raises survival rates in ventricular fibrillation. Apply AED pads directly to bare dry skin, follow voice prompts, and ensure nobody touches the patient during rhythm analysis or shock delivery.`,
      es: `# 1. Seguridad de la escena y valoración primaria ABCDE
Antes de atender a una víctima, el interviniente comprueba la seguridad del entorno para evitar nuevos riesgos. La valoración ABCDE prioriza amenazas vitales en orden estricto: Airway (vía aérea permeable), Breathing (ventilación y simetría torácica), Circulation (pulso y control de hemorragias), Disability (estado neurológico) y Exposure (exposición evitando hipotermia).

# 2. Estándares de RCP de alta calidad en adultos
Ante una persona inconsciente que no respira con normalidad, la reanimación cardiopulmonar inmediata preserva la perfusión cerebral. Se aplican compresiones torácicas a un ritmo de 100 a 120 por minuto y una profundidad de 5 a 6 centímetros en el centro del esternón, permitiendo la reexpansión completa del tórax.

# 3. Uso del Desfibrilador Externo Automático (DEA)
La desfibrilación temprana dentro de los primeros 3 a 5 minutos multiplica la supervivencia en fibrilación ventricular. Se colocan los parches sobre el pecho seco y se evita todo contacto con el paciente durante el análisis y la descarga.`,
    },
  },
  {
    id: 'starter_constitutional_law',
    category: 'Law & Civics',
    recommendedGoal: 'verbatim',
    title: {
      en: 'Foundational Constitutional Rights & Due Process',
      es: 'Derechos Constitucionales Fundamentales y Debido Proceso',
    },
    summary: {
      en: 'Statutory phrasing, separation of powers, proportionality, and due process.',
      es: 'Redacción normativa, separación de poderes, proporcionalidad y tutela judicial.',
    },
    content: {
      en: `Article 1. All persons are born free and equal in dignity and rights before the law, without discrimination based on origin, belief, or social condition.

Article 2. No individual shall be deprived of liberty, property, or essential rights except through due process of law conducted before an impartial and pre-established tribunal.

Article 3. Public authority is strictly bounded by the principle of legality; state organs may exercise only those powers expressly conferred by constitutional statute and proportional to legitimate public aims.`,
      es: `Artículo 1. Todas las personas nacen libres e iguales en dignidad y derechos ante la ley, sin que pueda prevalecer discriminación alguna por razón de origen, opinión o condición social.

Artículo 2. Nadie podrá ser privado de su libertad, bienes o derechos fundamentales sino en virtud de un procedimiento legal previo seguido ante un juez imparcial predeterminado por la ley.

Artículo 3. Los poderes públicos están sujetos al principio de legalidad y a la interdicción de la arbitrariedad; ninguna autoridad puede ejercer potestades fuera de las atribuciones expresamente conferidas por la Constitución.`,
    },
  },
  {
    id: 'starter_cell_biology',
    category: 'Biology',
    recommendedGoal: 'exam',
    title: {
      en: 'Cellular Respiration: Glycolysis, Krebs & ATP Synthase',
      es: 'Respiración Celular: Glucólisis, Ciclo de Krebs y ATP Sintasa',
    },
    summary: {
      en: 'Cytosol vs. mitochondrial matrix, NADH electron carriers, and chemiosmosis.',
      es: 'Citosol frente a matriz mitocondrial, transportadores NADH y quimiosmosis.',
    },
    content: {
      en: `# 1. Glycolysis in the Cytosol
Glycolysis splits one six-carbon glucose molecule into two three-carbon pyruvate molecules inside the cytosol, functioning independently of oxygen. This ten-step enzymatic pathway yields a net gain of 2 ATP molecules via substrate-level phosphorylation and reduces 2 NAD+ coenzymes into high-energy NADH carriers.

# 2. The Citric Acid (Krebs) Cycle
Inside the mitochondrial matrix, pyruvate converts into acetyl-CoA before entering the Krebs cycle. Each turn oxidizes carbon skeletons into carbon dioxide while generating NADH and FADH2 electron donors plus 1 GTP/ATP per acetyl group. These reduced coenzymes carry high-potential electrons toward the inner mitochondrial membrane.

# 3. Oxidative Phosphorylation and Chemiosmosis
Electrons from NADH and FADH2 traverse the electron transport chain, pumping protons across the inner membrane into the intermembrane space to create an electrochemical proton gradient. Protons flow back through ATP synthase rotors, driving chemiosmosis to produce roughly 28 to 32 ATP molecules per glucose.`,
      es: `# 1. Glucólisis en el citosol
La glucólisis divide una molécula de glucosa de seis carbonos en dos moléculas de piruvato de tres carbonos dentro del citosol, sin requerir oxígeno. Esta ruta enzimática produce una ganancia neta de 2 ATP por fosforilación a nivel de sustrato y reduce 2 coenzimas NAD+ a transportadores NADH.

# 2. El ciclo del ácido cítrico (Ciclo de Krebs)
En la matriz mitocondrial, el piruvato se transforma en acetil-CoA e ingresa al ciclo de Krebs. Cada vuelta libera dióxido de carbono y genera donadores electrónicos NADH y FADH2 además de 1 GTP/ATP por grupo acetilo, alimentando la fase mitocondrial final.

# 3. Fosforilación oxidativa y quimiosmosis
Los electrones del NADH y FADH2 recorren la cadena de transporte electrónico bombeando protones hacia el espacio intermembrana para crear un gradiente electroquímico. Al regresar por la ATP sintasa, impulsan la síntesis de entre 28 y 32 moléculas de ATP por glucosa.`,
    },
  },
  {
    id: 'starter_distributed_systems',
    category: 'Computer Science',
    recommendedGoal: 'exam',
    title: {
      en: 'Distributed Systems: CAP Theorem, Raft & Idempotency',
      es: 'Sistemas Distribuidos: Teorema CAP, Consenso Raft e Idempotencia',
    },
    summary: {
      en: 'Consistency vs. availability under partitions, leader election, and retry safety.',
      es: 'Consistencia frente a disponibilidad bajo particiones, elección de líder y reintentos.',
    },
    content: {
      en: `# 1. The CAP Theorem Tradeoff
During a network partition in a distributed data store, nodes cannot communicate reliably and the architecture must choose between Consistency and Availability. A CP system rejects or blocks writes on isolated partitions to guarantee linearizable reads, whereas an AP system serves stale reads to remain available and reconciles conflicts afterward.

# 2. Consensus with Raft Leader Election
Raft decomposes distributed consensus into leader election, log replication, and safety invariants. A single elected leader accepts client writes and appends log entries to followers; an entry commits only after a strict majority quorum acknowledges persistence, preventing split-brain divergence.

# 3. Idempotent Operations and Backoff
Because network timeouts make at-least-once delivery unavoidable, state-changing APIs use idempotency keys so duplicate retries execute only once. Clients pair idempotency with exponential backoff and random jitter to prevent synchronized thundering-herd retries.`,
      es: `# 1. El dilema del Teorema CAP
Cuando ocurre una partición de red en un sistema distribuido, los nodos quedan aislados y la arquitectura debe priorizar Consistencia (CP) o Disponibilidad (AP). Un sistema CP rechaza escrituras en minoría para garantizar lecturas linealizables, mientras que un sistema AP responde con datos eventualmente consistentes.

# 2. Consenso mediante Raft
Raft divide el consenso en elección de líder, replicación de registro y garantías de seguridad. Un único líder procesa escrituras y las replica a seguidores; cada entrada se confirma únicamente cuando una mayoría estricta (quorum) confirma su persistencia.

# 3. Operaciones idempotentes y retroceso exponencial
Ante reintentos de red inevitables, las claves de idempotencia aseguran que una operación duplicada no genere efectos repetidos. Los clientes combinan esto con retroceso exponencial y jitter aleatorio para evitar avalanchas de tráfico.`,
    },
  },
  {
    id: 'starter_public_speaking',
    category: 'Communication',
    recommendedGoal: 'verbatim',
    title: {
      en: 'Executive Speech Craft: Opening Hooks & Pacing',
      es: 'Oratoria Ejecutiva: Ganchos de Apertura y Ritmo Vocal',
    },
    summary: {
      en: '130 WPM pacing, strategic pauses, rule of three, and memorable closings.',
      es: 'Ritmo de 130 palabras/min, pausas estratégicas, regla de tres y cierres memorables.',
    },
    content: {
      en: `Every persuasive presentation wins or loses attention in its first twenty seconds. Instead of opening with administrative housekeeping, anchor the room with a concrete contrast between today's costly friction and tomorrow's measurable outcome.

Pause for two full seconds after your opening claim. Silence signals authority, lets complex numbers settle, and gives your audience cognitive space to connect the problem to their own decisions.

Finally, structure recommendations around three crisp pillars: what we observed, why delay compounds risk, and the single reversible step we can execute this week.`,
      es: `Toda presentación persuasiva gana o pierde la atención del público en sus primeros veinte segundos. En lugar de empezar con agradecimientos rutinarios, abre con un contraste concreto entre el coste actual de la inacción y el resultado medible que propones.

Haz una pausa silenciosa de dos segundos completos tras tu afirmación inicial. El silencio proyecta serenidad, permite asimilar las cifras clave y da espacio mental al oyente para conectar el problema con sus propias decisiones.

Por último, ordena tu recomendación en tres pilares claros: qué hemos comprobado, por qué posponer multiplica el riesgo y qué acción concreta podemos ejecutar esta semana.`,
    },
  },
];

export function getStarterCourseContent(spec: StarterCourseSpec, lang: SupportedLang) {
  const useEs = lang === 'es' || lang === 'pt';
  return {
    title: useEs ? spec.title.es : spec.title.en,
    summary: useEs ? spec.summary.es : spec.summary.en,
    content: useEs ? spec.content.es : spec.content.en,
  };
}
