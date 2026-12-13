"""Assign each question a topic using weighted keyword rules.
Usage: python classify.py raw_questions.json out_questions.json"""
import json, re, sys
from collections import Counter

# topic id -> list of (regex, weight)
RULES = {
 "ml-concepts": [
  (r"supervised|unsupervised|semi-supervised|self-supervised", 3), (r"reinforcement learning", 4),
  (r"overfit|underfit|bias.variance|generaliz", 4), (r"epoch|hyperparameter|learning rate|batch size", 3),
  (r"regression|classification|clustering|k-means|decision tree|neural network|deep learning", 2),
  (r"transfer learning", 3), (r"feature engineering|label(l)?ed data|training data|inference", 1),
  (r"structured data|unstructured|time.series|tabular", 2), (r"anomaly detection|computer vision|natural language processing|\bnlp\b", 1),
  (r"ml lifecycle|ml pipeline|phase of the ml|well-architected", 2), (r"artificial intelligence \(ai\)|machine learning \(ml\)", 1),
 ],
 "ml-metrics": [
  (r"\bprecision\b|\brecall\b|\bf1\b|confusion matrix|\bauc\b|\broc\b|\brmse\b|mean squared|r-squared|\bmae\b|mean absolute", 5),
  (r"\baccuracy\b", 1), (r"\bmetrics?\b", 2),
 ],
 "sagemaker": [
  (r"sagemaker", 2), (r"canvas|jumpstart|data wrangler|feature store|ground truth|model monitor|model registry|pipelines|studio|autopilot|model dashboard|debugger", 4),
  (r"inference option|real-time inference|serverless inference|asynchronous inference|batch transform", 5),
  (r"mlops|drift|retrain|deploy", 2),
 ],
 "ai-services": [
  (r"comprehend|rekognition|textract|transcribe|polly|translate|\blex\b|personalize|forecast|kendra|fraud detector|lookout|augmented ai|a2i", 4),
  (r"text-to-speech|speech-to-text|\bocr\b|extract text from", 2),
 ],
 "genai-concepts": [
  (r"token|embedding|transformer|diffusion|gan\b|variational|multimodal|context window", 3),
  (r"hallucinat|non-determin|foundation model|large language model|generative ai", 1),
  (r"\bcost\b|pricing|on-demand|provisioned throughput|latency", 1),
 ],
 "prompt-engineering": [
  (r"prompt", 2), (r"zero-shot|few-shot|one-shot|chain-of-thought|prompt template|negative prompt", 5),
  (r"temperature|top.?p\b|top.?k\b|max(imum)? tokens|stop sequence|inference parameter|response length", 5),
 ],
 "rag": [
  (r"retrieval.augmented|\brag\b|knowledge base|vector|semantic search|opensearch|pgvector|aurora|chunk|neptune|documentdb|memorydb", 5),
  (r"embedding", 2), (r"company's (own )?data|internal documents|proprietary data", 1),
 ],
 "fm-customization": [
  (r"fine-tun|fine tun|continued pre-?training|pre-?train|instruction.tun|distill|rlhf|reinforcement learning from human feedback|domain adaptation|custom model", 5),
  (r"labeled|training dataset|customiz", 1),
 ],
 "bedrock": [
  (r"bedrock", 3), (r"agents? for amazon bedrock|bedrock agent|agentcore|agentic|\bagent", 3), (r"amazon q|partyrock|nova|titan|claude|llama", 3),
  (r"provisioned throughput|on-demand|batch inference|model access|playground|model context protocol|mcp\b|flows", 3),
 ],
 "ml-metrics#2": [
  (r"rouge|bleu|bertscore|perplexity|benchmark|human evaluation|model evaluation|evaluate (the |a )?(fm|foundation model|llm|model output)", 5),
  (r"evaluat", 1),
 ],
 "responsible-ai": [
  (r"bias|fair|explainab|interpretab|transparen|responsible|toxic|harmful|ethic|inclusiv|divers|robust|veracity", 4),
  (r"guardrail|clarify|model card|partial dependence|shap|human review|human oversight|watermark", 4),
  (r"denied topic|content filter|safety|safeguard", 3),
 ],
 "security": [
  (r"privatelink|vpc endpoint|private network|public internet", 6), (r"\biam\b|role|permission|least privilege|access control|encrypt|kms|key management|privatelink|vpc|endpoint policy|secrets|macie|inspector|guardduty|pii|sensitive data|data privacy|prompt injection|jailbreak|poisoning|attack|threat|vulnerab|secure|security", 3),
 ],
 "governance": [
  (r"compliance|regulat|govern|audit|cloudtrail|aws config|audit manager|aws artifact|trusted advisor|shared responsibility|data lineage|data residency|retention|logging|cloudwatch|well-architected|catalog|lake formation|policy|policies|iso|soc |gdpr|hipaa", 3),
 ],
}

def score(q):
    stem = q["question"].lower()
    correct = " ".join(o["text"] for o in q["options"] if o["key"] in q["answer"]).lower()
    others = " ".join(o["text"] for o in q["options"]).lower()
    expl = q["explanation"][:400].lower()
    s = Counter()
    for key, rules in RULES.items():
        t = key.split("#")[0]
        for pat, w in rules:
            s[t] += w * (2 * len(re.findall(pat, stem)) + 3 * len(re.findall(pat, correct))
                         + 0.3 * len(re.findall(pat, others)) + 0.5 * len(re.findall(pat, expl)))
    return s

raw = json.load(open(sys.argv[1]))
for q in raw:
    s = score(q)
    q["topic"] = s.most_common(1)[0][0] if s and s.most_common(1)[0][1] > 0 else "ml-concepts"
json.dump(raw, open(sys.argv[2], "w"), ensure_ascii=False)
print(Counter(q["topic"] for q in raw))
