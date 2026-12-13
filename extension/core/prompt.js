/* Feiyu Assistant - prompt building (shared rules across platforms) */
(function () {
  const NS = (window.__FEIYU__ = window.__FEIYU__ || {})

  const CORE = [
    '1. 先判断我真正在问什么，第一句直接回应它；不要复述题目或问题，不要写「好的」「下面」「总的来说」这类开场。',
    '2. 按题型处理：概念题用大白话讲清是什么；问「为什么」讲原因而不是重复定义；问「怎么做」给可以直接照着做的步骤；数学题保留关键计算和中间结果；证明题不跳关键逻辑；比较题讲清区别与联系；易混点给一个小对比例子。',
    '3. 只把【本题引用的原文】当作题目语境，不混用其他题目的内容；原文没有的内容要标成「补充」，不能冒充教材原文；原文和问题无关时先说明；条件不足就说缺什么，不编答案。',
    '4. 回答前在心里自查：计算、正负号、公式或定理的适用条件、特殊情况、逻辑是否连续、结论是否真的回答了问题；不要把自查过程逐条写出来。',
    '5. 中文口语化；术语第一次出现顺带解释；易错处点一句，必要时给一句记忆方法；不写总结段、不堆拓展、不客套。',
  ].join('\n')

  const RULES = {
    brief: '【回答要求·简洁】\n' + CORE + '\n篇幅：结论先行，简单问题 1～5 句就够；只有证明和多步计算才按需要展开，不为了短而省掉必要推导。',
    standard: '【回答要求·标准】\n' + CORE + '\n篇幅：结论 + 关键步骤 + 必要说明；简单题更短、难题可更长，推导不计入篇幅。',
    detailed: '【回答要求·详细】\n' + CORE + '\n篇幅：完整原理、推导过程、易错点和必要的例子；不写与问题无关的背景。',
  }

  function buildPrompt(quote, question, mode) {
    const parts = []
    const rule = RULES[mode] || RULES.brief
    parts.push(rule)
    const passage = String(quote || '').trim()
    const ask = String(question || '').trim()
    if (passage) parts.push('【本题引用的原文】\n' + passage)
    if (ask) parts.push('【我的问题】\n' + ask)
    return parts.join('\n\n')
  }

  NS.prompt = { RULES, buildPrompt, MODES: ['brief', 'standard', 'detailed'] }
})()
