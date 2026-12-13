// Topics grouped by the official AIF-C01 exam domains.
// Study notes are condensed key points: verify against current AWS docs before relying on them.

export const DOMAINS = [
  { id: 1, name: 'Domain 1: Fundamentals of AI and ML', weight: '20%' },
  { id: 2, name: 'Domain 2: Fundamentals of Generative AI', weight: '24%' },
  { id: 3, name: 'Domain 3: Applications of Foundation Models', weight: '28%' },
  { id: 4, name: 'Domain 4: Guidelines for Responsible AI', weight: '14%' },
  { id: 5, name: 'Domain 5: Security, Compliance and Governance', weight: '14%' },
]

export const TOPICS = [
  {
    id: 'ml-concepts',
    domain: 1,
    name: 'ML Concepts & Learning Types',
    icon: '🧠',
    notes: [
      {
        title: 'AI vs ML vs Deep Learning vs GenAI',
        points: [
          'AI is the broad field. ML is a subset that learns patterns from data. Deep learning uses multi-layer neural networks. Generative AI creates new content (text, images, code).',
          'Use ML when patterns are too complex for hand-written rules. Do NOT use ML when a simple deterministic rule works, or when you need an exact, guaranteed answer.',
        ],
      },
      {
        title: 'Learning types',
        points: [
          'Supervised: labelled data. Classification (discrete label: spam / not spam) and regression (continuous number: house price).',
          'Unsupervised: no labels. Clustering (customer segmentation, k-means), dimensionality reduction, anomaly detection.',
          'Reinforcement learning: an agent learns by reward and penalty through trial and error (robots, games, AWS DeepRacer).',
          'Semi-supervised: a small labelled set plus a large unlabelled set. Self-supervised: the model creates its own labels from the data (how LLMs are pre-trained).',
          'Transfer learning: reuse a pre-trained model and adapt it to a new, related task instead of training from scratch.',
        ],
      },
      {
        title: 'Data types',
        points: [
          'Structured / tabular: rows and columns. Unstructured: text, images, audio, video.',
          'Time series: values ordered over time (forecasting demand, sensor readings, network disruptions).',
          'Labelled vs unlabelled data decides supervised vs unsupervised.',
        ],
      },
      {
        title: 'Training concepts',
        points: [
          'Overfitting: great on training data, poor on new data (high variance). Fix with more data, regularisation, early stopping, simpler model, data augmentation.',
          'Underfitting: poor on both training and new data (high bias). Fix with a more complex model, more features, longer training.',
          'Epoch = one full pass through the training data. Batch size = samples per update. Learning rate = step size of each update.',
          'Hyperparameters are set before training (learning rate, epochs). Parameters (weights) are learned during training.',
          'Inference = using a trained model to make predictions on new data.',
          'Interpretability trade-off: simple models (linear/logistic regression, decision trees) are easy to explain; neural networks perform better on complex data but are harder to explain.',
        ],
      },
      {
        title: 'ML lifecycle (order matters)',
        points: [
          '1. Identify business goal → 2. Frame the ML problem → 3. Collect data → 4. Pre-process data (clean, feature engineering) → 5. Train → 6. Evaluate → 7. Deploy → 8. Monitor (and retrain).',
          'Feature engineering = selecting and transforming raw data into useful inputs for the model.',
          'Exploratory data analysis (EDA) = understanding data through statistics and visualisation (correlation, distributions).',
        ],
      },
    ],
  },
  {
    id: 'ml-metrics',
    domain: 1,
    name: 'Model Evaluation & Metrics',
    icon: '📏',
    notes: [
      {
        title: 'Classification metrics',
        points: [
          'Accuracy = correct predictions / total. Misleading on imbalanced data.',
          'Precision = TP / (TP + FP). Use when false positives are costly (spam filter flagging real mail).',
          'Recall (sensitivity) = TP / (TP + FN). Use when false negatives are costly (missing a disease or fraud).',
          'F1 score = harmonic mean of precision and recall. Best single metric for imbalanced binary classification (churn, fraud).',
          'Confusion matrix = table of TP, FP, TN, FN. AUC-ROC = how well the model separates classes across thresholds.',
        ],
      },
      {
        title: 'Regression metrics',
        points: [
          'RMSE / MSE / MAE: average size of the error for numeric predictions (prices, demand). Lower is better.',
          'R-squared: how much variance the model explains (closer to 1 is better).',
        ],
      },
      {
        title: 'Generative AI metrics',
        points: [
          'ROUGE: overlap with reference text, recall-oriented. Classic answer for SUMMARISATION.',
          'BLEU: precision of n-grams vs reference. Classic answer for TRANSLATION.',
          'BERTScore: semantic similarity using embeddings (meaning, not exact words).',
          'Perplexity: how well a language model predicts text (lower is better).',
          'RAG metrics: faithfulness (answer grounded in retrieved context, no hallucination), answer relevance, context relevance/precision.',
        ],
      },
      {
        title: 'Evaluating foundation models',
        points: [
          'Amazon Bedrock Model Evaluation: automatic evaluation (built-in metrics and datasets for accuracy, robustness, toxicity) or human evaluation (your team or an AWS-managed team for subjective qualities like style, tone, helpfulness).',
          'LLM-as-a-judge: another model grades responses at scale.',
          'Benchmark datasets = least admin effort to compare models (including for bias). Custom prompt datasets for your own use case.',
          'Business metrics matter too: conversion rate, average call duration, customer satisfaction, cost per user, ROI.',
          'Best way to check an FM meets business objectives: assess alignment with the specific use case, not just generic benchmarks.',
        ],
      },
    ],
  },
  {
    id: 'sagemaker',
    domain: 1,
    name: 'Amazon SageMaker & MLOps',
    icon: '🛠️',
    notes: [
      {
        title: 'SageMaker features you must recognise',
        points: [
          'SageMaker Canvas: no-code ML for business analysts (point-and-click predictions).',
          'SageMaker JumpStart: hub of pre-trained models and solution templates; deploy or fine-tune with little effort.',
          'SageMaker Data Wrangler: prepare, clean and visualise data with low code.',
          'SageMaker Feature Store: store, share and reuse features across teams and models.',
          'SageMaker Ground Truth: data labelling (human labellers, including RLHF-style feedback).',
          'SageMaker Clarify: detect bias and explain predictions (SHAP, partial dependence). Also evaluates FMs.',
          'SageMaker Model Monitor: detect data/model drift and quality issues in production.',
          'SageMaker Model Registry: catalogue and version models, manage approval for deployment.',
          'SageMaker Model Cards: document model purpose, training details, risk rating (governance).',
          'SageMaker Model Dashboard: one view of all models, monitoring and alerts. SageMaker Role Manager: least-privilege personas.',
          'SageMaker Pipelines: CI/CD workflow orchestration for ML (MLOps). Autopilot: AutoML.',
          'SageMaker Debugger: monitor training (gradients, resource bottlenecks).',
        ],
      },
      {
        title: 'Inference options (common exam question)',
        points: [
          'Real-time: persistent endpoint, low latency, small payloads, steady traffic.',
          'Serverless: intermittent or unpredictable traffic, pay per use, tolerates cold starts.',
          'Asynchronous: large payloads (up to 1 GB) and long processing (up to 1 hour), near real-time, queues requests.',
          'Batch transform: offline predictions on a whole dataset, no persistent endpoint needed.',
          'Edge: small/optimised models on devices for lowest latency (SageMaker Neo, small language models).',
        ],
      },
      {
        title: 'MLOps',
        points: [
          'Automate training, testing, deployment and monitoring; version data, code and models.',
          'Data drift / concept drift: model accuracy drops over time, so monitor and retrain with newer data.',
          'Reproducibility and experiment tracking (SageMaker Experiments / managed MLflow).',
        ],
      },
    ],
  },
  {
    id: 'ai-services',
    domain: 1,
    name: 'AWS AI Services',
    icon: '🧩',
    notes: [
      {
        title: 'Match the service to the task',
        points: [
          'Amazon Comprehend: NLP on text (sentiment, entities, key phrases, PII detection, topic modelling).',
          'Amazon Rekognition: image and video analysis (objects, faces, content moderation of images).',
          'Amazon Textract: extract text, forms and tables from scanned documents (OCR+).',
          'Amazon Transcribe: speech to text (call recordings, subtitles). Amazon Polly: text to speech.',
          'Amazon Translate: language translation. Amazon Lex: conversational chatbots (voice/text, same tech as Alexa).',
          'Amazon Personalize: recommendations (products, movies) from user history.',
          'Amazon Kendra: intelligent enterprise document search (also a RAG retriever).',
          'Amazon Fraud Detector: online fraud. Amazon Forecast: time-series forecasting (note: closed to new customers, check current docs).',
          'Amazon Augmented AI (A2I): human review of low-confidence ML predictions.',
          'Amazon Comprehend Medical / Transcribe Medical: healthcare text and speech.',
        ],
      },
      {
        title: 'Exam tip',
        points: [
          'If a pre-built AI service solves it, that is usually the LEAST operational overhead answer over building a custom SageMaker model.',
        ],
      },
    ],
  },
  {
    id: 'genai-concepts',
    domain: 2,
    name: 'Generative AI & FM Concepts',
    icon: '✨',
    notes: [
      {
        title: 'Core terms',
        points: [
          'Foundation model (FM): large model pre-trained on broad data, adaptable to many tasks. LLM: an FM for language.',
          'Token: a chunk of text (word or sub-word) that the model processes. Pricing and context limits are in tokens.',
          'Context window: maximum tokens (input + output) the model can consider at once.',
          'Embedding: numeric vector representing meaning; similar meanings are close in vector space.',
          'LLMs generate text by predicting the next token based on probability, repeatedly.',
          'Outputs are non-deterministic: the same prompt can give different answers.',
        ],
      },
      {
        title: 'Model architectures',
        points: [
          'Transformer: uses self-attention; basis of LLMs (GPT = generative pre-trained transformer).',
          'Diffusion models: generate images by learning to remove noise (text-to-image, e.g. Stable Diffusion).',
          'GANs: generator vs discriminator compete. VAEs: encode/decode to latent space.',
          'Multimodal models: handle multiple input/output types (text + image).',
        ],
      },
      {
        title: 'Strengths and limitations',
        points: [
          'Strengths: adaptability, speed to content, natural conversation, summarisation, code generation.',
          'Hallucination: plausible but false output. Reduce with RAG, grounding, lower temperature, guardrails.',
          'Other risks: toxicity, bias, IP infringement/plagiarism, data leakage, non-determinism, knowledge cut-off.',
        ],
      },
      {
        title: 'Cost and performance factors',
        points: [
          'Bigger models: usually more capable but slower and more expensive. Smaller models: faster, cheaper, can run at the edge.',
          'Cost drivers: number of input/output tokens, model choice, pricing mode (on-demand vs provisioned throughput).',
          'GenAI lifecycle: define use case → select model → adapt (prompt, RAG, fine-tune) → evaluate → deploy → monitor.',
        ],
      },
    ],
  },
  {
    id: 'prompt-engineering',
    domain: 3,
    name: 'Prompt Engineering & Inference Parameters',
    icon: '💬',
    notes: [
      {
        title: 'Techniques',
        points: [
          'Zero-shot: task with no examples. Few-shot: include a few examples in the prompt. One-shot: one example.',
          'Chain-of-thought: ask the model to "think step by step" for reasoning tasks.',
          'Prompt chaining: break a complex task into smaller prompts run in sequence.',
          'Prompt template: reusable prompt with placeholders. Negative prompting: say what NOT to include.',
          'Good prompts include: instructions, context, input data, output format (length, language, tone), examples.',
          'Prompt engineering is the cheapest, fastest way to customise outputs (no training cost).',
        ],
      },
      {
        title: 'Inference parameters',
        points: [
          'Temperature: randomness. Low = focused, consistent, factual. High = creative, diverse.',
          'Top-p (nucleus): sample from the smallest set of tokens whose probabilities add up to p. Top-k: sample from the k most likely tokens.',
          'Maximum tokens / response length: caps output length (and cost). Stop sequences: tell the model where to stop.',
          'Want shorter answers in a specific language? Adjust the prompt (and max tokens), not temperature.',
        ],
      },
      {
        title: 'Prompt risks',
        points: [
          'Prompt injection: malicious input that overrides instructions. Jailbreak: bypass safety rules.',
          'Prompt leakage: exposing the hidden system prompt. Prompt poisoning: tampered data or templates.',
          'Mitigate with guardrails, input validation, least-privilege tools, and output filtering.',
        ],
      },
    ],
  },
  {
    id: 'rag',
    domain: 3,
    name: 'RAG, Knowledge Bases & Vector Stores',
    icon: '📚',
    notes: [
      {
        title: 'Retrieval Augmented Generation',
        points: [
          'RAG = retrieve relevant chunks from your own data and add them to the prompt so the FM answers from them.',
          'Use RAG when data changes often, must be cited, or is private. No model retraining needed, so it is cheaper than fine-tuning.',
          'Reduces hallucinations and keeps answers current.',
          'Pipeline: ingest docs → chunk → create embeddings → store in vector DB (index) → at query time embed the question → similarity search → augment prompt → generate.',
          'Embedding generation and index creation can be done offline in batch; retrieval and generation happen at query time.',
        ],
      },
      {
        title: 'Amazon Bedrock Knowledge Bases',
        points: [
          'Fully managed RAG: connect S3 (and other sources), auto chunk + embed + store, with citations.',
          'Least development effort answer for "chatbot over company documents".',
        ],
      },
      {
        title: 'Vector stores on AWS',
        points: [
          'Amazon OpenSearch Service / OpenSearch Serverless (vector engine, k-NN search).',
          'Amazon Aurora PostgreSQL and RDS for PostgreSQL with pgvector.',
          'Amazon Neptune Analytics (graph + vectors), Amazon DocumentDB, Amazon MemoryDB, Amazon S3 Vectors.',
          'Amazon Kendra can act as a managed retriever for enterprise search.',
        ],
      },
    ],
  },
  {
    id: 'fm-customization',
    domain: 3,
    name: 'Fine-tuning & Model Customisation',
    icon: '🎯',
    notes: [
      {
        title: 'Customisation options (cheapest to most expensive)',
        points: [
          'Prompt engineering → RAG → fine-tuning → continued pre-training → training from scratch.',
          'Fine-tuning: train on a smaller LABELLED dataset (prompt/response pairs) to improve a specific task or style.',
          'Instruction tuning: fine-tune on instruction/response examples so the model follows instructions better.',
          'Continued pre-training (domain adaptation): train on large UNLABELLED domain data (medical, legal) to learn the domain vocabulary.',
          'Distillation: a smaller "student" model learns from a larger "teacher" model; cheaper, faster inference.',
          'RLHF: reinforcement learning from human feedback; humans rank responses to align the model with preferences.',
        ],
      },
      {
        title: 'Practical points',
        points: [
          'Fine-tuning data must be good quality, relevant and representative; prepare it (clean, remove PII, label).',
          'A fine-tuned (custom) model on Amazon Bedrock requires Provisioned Throughput to run inference.',
          'Fine-tuning changes model weights; RAG and prompting do not.',
          'Catastrophic forgetting: fine-tuning can degrade earlier general skills.',
          'Choosing a pre-trained model: consider latency, model size, cost, modality, language support, context length, and customisation options.',
        ],
      },
    ],
  },
  {
    id: 'bedrock',
    domain: 3,
    name: 'Amazon Bedrock, Agents & Amazon Q',
    icon: '🪨',
    notes: [
      {
        title: 'Amazon Bedrock',
        points: [
          'Fully managed, serverless access to FMs from Amazon (Nova, Titan) and third parties (Anthropic Claude, Meta Llama, Mistral, Cohere, Stability AI, etc.) through one API.',
          'Your data is not used to train the base models and stays in the Region.',
          'Playgrounds: try models and prompts in the console. Model evaluation: compare models.',
          'Pricing modes: on-demand (pay per token, variable traffic), batch inference (async, around 50% cheaper, not urgent), Provisioned Throughput (reserved model units for steady/high traffic, required for custom models).',
          'Cross-Region inference: route requests across Regions for higher throughput.',
        ],
      },
      {
        title: 'Agents',
        points: [
          'Amazon Bedrock Agents: FMs that plan multi-step tasks, call APIs (action groups via Lambda) and query knowledge bases.',
          'Amazon Bedrock AgentCore: build, deploy and operate agents at scale with any framework/model (runtime, memory, identity, gateway, observability).',
          'Model Context Protocol (MCP): open standard for connecting AI assistants to tools and data sources.',
          'Amazon Bedrock Flows: link prompts, models and services into workflows. Prompt Management: store and version prompts.',
        ],
      },
      {
        title: 'Amazon Q and other tools',
        points: [
          'Amazon Q Business: GenAI assistant over your company data (connectors, respects permissions).',
          'Amazon Q Developer: coding assistant (code generation, explanations, security scans, AWS help).',
          'Amazon Q in QuickSight: natural-language BI questions and dashboards.',
          'PartyRock: no-code playground to build GenAI apps for learning.',
        ],
      },
    ],
  },
  {
    id: 'responsible-ai',
    domain: 4,
    name: 'Responsible AI, Bias & Guardrails',
    icon: '⚖️',
    notes: [
      {
        title: 'Dimensions of responsible AI',
        points: [
          'Fairness, explainability, privacy and security, safety, controllability, veracity and robustness, governance, transparency.',
          'Bias usually comes from unrepresentative or imbalanced training data. Fix with diverse, balanced, inclusive datasets and regular audits.',
          'Model types of bias: sampling bias, measurement bias, observer/confirmation bias; also variance and overfitting cause unreliable results.',
        ],
      },
      {
        title: 'Explainability and transparency',
        points: [
          'Interpretability = understanding HOW the model works internally. Explainability = explaining WHY a prediction was made.',
          'Partial dependence plots (PDPs) and SHAP values show feature influence; used for transparency reports.',
          'SageMaker Clarify: bias detection (pre- and post-training) and explainability.',
          'SageMaker Model Cards and AWS AI Service Cards: document intended use, limitations and risks (transparency).',
          'Amazon A2I / human-in-the-loop: humans review sensitive or low-confidence decisions.',
        ],
      },
      {
        title: 'Amazon Bedrock Guardrails',
        points: [
          'Content filters: hate, insults, sexual, violence, misconduct, prompt attacks.',
          'Denied topics: block whole subjects (e.g. political content, investment advice).',
          'Word filters: block specific words or phrases. Sensitive information filters: mask or block PII.',
          'Contextual grounding checks: detect hallucinations / ungrounded or irrelevant answers. Automated Reasoning checks: verify against rules.',
          'Least effort answer for "configurable safeguards on an LLM app".',
        ],
      },
      {
        title: 'Other considerations',
        points: [
          'Watermarking/labelling AI-generated content, respecting IP and copyright, environmental impact (choose efficient models).',
          'Use legally licensed data and get consent; consider the effect on people (inclusivity, accessibility).',
        ],
      },
    ],
  },
  {
    id: 'security',
    domain: 5,
    name: 'Security & Privacy',
    icon: '🔒',
    notes: [
      {
        title: 'Access and network',
        points: [
          'IAM: identity-based policies, roles and least privilege control who can call Bedrock/SageMaker.',
          'AWS PrivateLink / VPC endpoints: keep traffic to Bedrock or SageMaker on the private AWS network, not the public internet.',
          'Encryption: AWS KMS for data at rest (customer managed keys), TLS for data in transit.',
          'Amazon S3 bucket policies and Block Public Access protect training data.',
        ],
      },
      {
        title: 'Detection services',
        points: [
          'Amazon Macie: discover and protect sensitive data (PII) in Amazon S3.',
          'Amazon Inspector: automated vulnerability scanning (EC2, ECR images, Lambda).',
          'Amazon GuardDuty: threat detection from logs. AWS Security Hub: aggregated security findings.',
        ],
      },
      {
        title: 'AI-specific threats',
        points: [
          'Prompt injection, jailbreaking, prompt leakage, data poisoning (malicious training data), model inversion / extraction, adversarial inputs.',
          'Mitigate with guardrails, input/output validation, data provenance, least privilege for agents, and monitoring.',
          'Shared responsibility: AWS secures the cloud (infrastructure); you secure what you put in it (data, access, prompts, app config).',
        ],
      },
    ],
  },
  {
    id: 'governance',
    domain: 5,
    name: 'Compliance & Governance',
    icon: '📋',
    notes: [
      {
        title: 'Know which service does what',
        points: [
          'AWS CloudTrail: records API calls (who did what, when). Answer for "detect unauthorised API access to Bedrock" and auditing.',
          'Amazon CloudWatch: metrics, logs and alarms (performance, invocation logging).',
          'AWS Config: records resource configuration and checks compliance rules over time.',
          'AWS Audit Manager: continuously collect evidence for audits against frameworks.',
          'AWS Artifact: download AWS compliance reports (SOC, ISO) and agreements; notifications for third-party (ISV) reports.',
          'AWS Trusted Advisor: best-practice checks (cost, security, performance, limits).',
          'Amazon Inspector: vulnerability management. AWS Well-Architected Tool: review workloads against the pillars.',
        ],
      },
      {
        title: 'Data governance',
        points: [
          'Data lifecycle policies, retention, access controls, logging and monitoring.',
          'Data lineage and cataloguing (AWS Glue Data Catalog, Amazon SageMaker Catalog / DataZone), AWS Lake Formation for fine-grained data permissions.',
          'Data residency: keep data in specific Regions. Data quality and provenance (source citation) matter for trust.',
        ],
      },
      {
        title: 'Governance frameworks',
        points: [
          'Generative AI Security Scoping Matrix: classifies GenAI use cases from consumer apps (scope 1) to self-trained models (scope 5) to set security responsibilities.',
          'Governance practices: policies, review boards, model cards, audits, transparency, monitoring, human oversight.',
          'Regulations and standards: GDPR, HIPAA, ISO 42001 (AI management), EU AI Act, NIST AI RMF.',
        ],
      },
    ],
  },
]

export const TOPIC_BY_ID = Object.fromEntries(TOPICS.map((t) => [t.id, t]))
