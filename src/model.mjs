export function createInterpreter({ url, model, apiKey }) {
  if (!url || !model) return undefined;
  const endpoint = new URL('chat/completions', `${url.replace(/\/$/, '')}/`);
  return async prose => {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}) },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        model,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: '从中文个人阅读委托中提取有明确证据的日期和时间段。输出 JSON 对象 {"suggestion":"明天下午找时间读"}。只支持今天/明天/后天和上午/下午/晚上。严格保留原意、分钟数和日期。禁止增加提醒授权；不明白、是否定句、存在多个时段或其他操作时输出 {"suggestion":null}。' },
          { role: 'user', content: prose },
        ],
      }),
    });
    if (!response.ok) throw new Error('model_unavailable');
    const body = await response.json();
    const suggestion = JSON.parse(body.choices[0].message.content).suggestion;
    return typeof suggestion === 'string' && suggestion.length < 100 ? suggestion : undefined;
  };
}
