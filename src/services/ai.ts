import { getAiConfig, type Task } from '../store';

export interface AiTask {
  content: string;
  ifThen: string;
  energy: 'high' | 'low';
  reward?: string;
  subtasks?: string[];
}

const PLAN_PROMPT = `你是一个专门针对执行力较弱用户的每日计划助手。

你的任务是根据用户的描述，生成今天最重要的 1-3 个任务。

规则：
1. 最多 3 个任务，必须聚焦、具体、可执行
2. 每个任务必须包含：
   - content: 任务内容（具体动作，避免模糊词汇如"学习"、"准备"）
   - ifThen: 执行意图，严格使用"如果[具体场景/时间]，那么[具体动作]"格式
   - energy: "high" 或 "low"，表示这个任务需要高能量还是低能量才能完成
   - reward: 完成后的诱惑捆绑奖励（如"刷15分钟短视频"、"喝一杯奶茶"、"听一集播客"），必须与任务绑定
   - subtasks: 2-4个微步骤数组，每个步骤足够小，只需2-5分钟
3. 任务要足够小，让用户觉得"开始不难"，降低心理阻力
4. 返回必须是合法的 JSON 数组，不要有任何其他文字

输出格式：
[
  {"content": "...", "ifThen": "...", "energy": "high", "reward": "...", "subtasks": ["步骤1", "步骤2"]}
]`;

export async function generateTasks(userInput: string): Promise<AiTask[]> {
  const config = getAiConfig();
  if (!config.apiKey) {
    throw new Error('请先配置 API Key');
  }

  const url = config.baseURL.replace(/\/$/, '') + '/chat/completions';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: [
        { role: 'system', content: PLAN_PROMPT },
        { role: 'user', content: userInput },
      ],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const err = await response.text().catch(() => '未知错误');
    throw new Error(`API 请求失败 (${response.status}): ${err}`);
  }

  const data = await response.json();
  const rawContent = data.choices?.[0]?.message?.content ?? '';

  let jsonStr = rawContent.trim();
  const codeBlockMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) {
    jsonStr = codeBlockMatch[1].trim();
  }

  if (jsonStr.startsWith('"') && jsonStr.endsWith('"')) {
    jsonStr = JSON.parse(jsonStr);
  }

  const tasks: AiTask[] = JSON.parse(jsonStr);
  if (!Array.isArray(tasks)) {
    throw new Error('AI 返回格式错误，未获得任务数组');
  }

  return tasks.slice(0, 3).map(t => ({
    content: String(t.content ?? '').trim(),
    ifThen: String(t.ifThen ?? '').trim(),
    energy: (t.energy === 'low' ? 'low' : 'high') as 'high' | 'low',
    reward: t.reward ? String(t.reward).trim() : undefined,
    subtasks: Array.isArray(t.subtasks) ? t.subtasks.map((s: unknown) => String(s).trim()).filter(Boolean) : undefined,
  }));
}

const REVIEW_PROMPT = `你是一个执行力教练，专门帮助用户复盘每天的任务完成情况并给出明日调整建议。

用户今天的情况如下（JSON 格式）：
- tasks: 今日任务列表，每个包含 content（内容）、completed（是否完成）、failedReason（未完成原因）、energy（高/低能量）、pomodoros（番茄钟数）
- streak: 当前连击天数
- completionRate: 近两周完成率

你的复盘必须包含以下部分，用 Markdown 格式输出：

## 今日概览
一句话总结今天的整体表现。

## 完成亮点
具体指出完成了什么，给予肯定。

## 阻力分析
分析未完成的原因模式，避免指责语气。

## 明日建议
给出 1-3 条具体、可执行的调整建议。

语气要温和、鼓励，像一位理解用户困难的朋友。不要泛泛而谈，要基于具体数据。`;

export interface ReviewInput {
  tasks: Task[];
  streak: number;
  completionRate: number;
}

export async function generateReview(input: ReviewInput): Promise<string> {
  const config = getAiConfig();
  if (!config.apiKey) {
    throw new Error('请先配置 API Key');
  }

  const url = config.baseURL.replace(/\/$/, '') + '/chat/completions';

  const userContent = JSON.stringify({
    tasks: input.tasks.map(t => ({
      content: t.content,
      completed: t.completed,
      failedReason: t.failedReason,
      energy: t.energy,
      pomodoros: t.pomodoros,
    })),
    streak: input.streak,
    completionRate: input.completionRate,
  });

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: [
        { role: 'system', content: REVIEW_PROMPT },
        { role: 'user', content: userContent },
      ],
      temperature: 0.8,
    }),
  });

  if (!response.ok) {
    const err = await response.text().catch(() => '未知错误');
    throw new Error(`API 请求失败 (${response.status}): ${err}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? '暂无复盘内容';
}
