require('dotenv').config();
const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.post('/api/generate-reply', async (req, res) => {
  const { nickname, visitCount, lastVisit, job, memo, types, statuses, goal, message } = req.body;

  // ===== 来店回数 × 日数で戦略を決める =====
  let coreStrategy = '';

  if (visitCount === '初回') {
    // 初回客：来店を急かさない。関係を育てる段階
    coreStrategy = `
【初回客戦略】
- 絶対に来店を急かさない。「いつ来れる？」系は全てNG
- 目的は「また連絡したい」と思わせること
- 3通目は来店ではなく「また話しかけたくなる」質問で終わる
- 例：「仕事の話もっと聞きたいな」「その話の続き気になる」
- 焦らず関係を育てることが最終的に来店確率を上げる`;
  } else if (visitCount === '2〜3回') {
    if (lastVisit === '数日前') {
      coreStrategy = `
【2〜3回・数日前戦略】
- 関係が温まってきてる段階。特別感を演出する
- 3通目は「今週暇な日ある？」（来店前提で予定を聞く。断りにくい）
- 来店を急かさず、でも自然に予定を聞く`;
    } else if (lastVisit === '1週間前') {
      coreStrategy = `
【2〜3回・1週間戦略】
- そろそろ会いたい気持ちを引き出す
- 3通目は「今週末どう？」（週末限定にすることで決断しやすくする）`;
    } else {
      coreStrategy = `
【2〜3回・間が空いた戦略】
- 間が空いてることに触れずに自然に引き戻す
- 罪悪感を軽く刺激する：「最近連絡なかったからちょっと寂しかった」
- 3通目は「久しぶりにゆっくり話したいな、今月どう？」`;
    }
  } else if (visitCount === '常連') {
    if (lastVisit === '数日前') {
      coreStrategy = `
【常連・数日前戦略】
- 関係が深い。甘えさせても大丈夫な段階
- 3通目は「また会いたいな、今週来れそう？」（ストレートに聞いてOK）
- 常連には直接的な方が喜ばれる`;
    } else if (lastVisit === '1週間前') {
      coreStrategy = `
【常連・1週間戦略】
- 自然なタイミング。プライベートな話を交えて来店を引き出す
- 3通目は「今週暇な日ある？会いたい」`;
    } else if (lastVisit === '2週間以上前') {
      coreStrategy = `
【常連・2週間以上戦略】
- 少し間が空いてる。寂しさを演出して罪悪感を刺激
- 「最近来てくれなくて寂しい」は使わない。重い
- 代わりに「なんか最近バタバタしてた？」と相手を気遣う形で引き戻す
- 3通目は「今月中に絶対来てよ、話したいことあるし」`;
    } else {
      coreStrategy = `
【常連・1ヶ月以上戦略】
- 完全に掘り起こしが必要
- 責めず、でも存在感を思い出させる
- 「久しぶりすぎてどうしてるか気になってた」
- 3通目は「今月会えない？ちょっと話したいことあって」（秘密感で興味を引く）`;
    }
  }

  // ===== タイプ別の感情アプローチ =====
  let emotionApproach = '';
  if (types.includes('ガチ恋気味')) {
    emotionApproach = '他の人の話が来たら「ふーん」「そっか」で軽くスルー。気にしてない風を装って嫉妬させる。「頑張ってね」は絶対NG。';
  } else if (types.includes('プライド高め')) {
    emotionApproach = '褒めて立てる。「さすが」「やっぱ違う」を使う。絶対に否定しない。意見を求める形で会話を続ける。';
  } else if (types.includes('病み気味') || types.includes('話聞いてほしい系')) {
    emotionApproach = '全肯定・共感100%。「わかるよ」「それは大変だったね」。解決策は出さない。ただ聞いてあげる姿勢。';
  } else if (types.includes('甘えたい系')) {
    emotionApproach = '甘えさせてあげる。「会いたいな」を自然に引き出す。こちらからも「会いたい」を使ってOK。';
  } else if (types.includes('ドライ・クール')) {
    emotionApproach = 'あっさり返す。長文NG。1〜2文で終わる。でもさりげなく気にかけてる感を出す。';
  } else if (types.includes('ノリいい')) {
    emotionApproach = 'テンションを合わせる。笑いを入れる。軽くいじる。距離を一気に縮める。';
  } else {
    emotionApproach = '自然な共感。重くならず、でも気にかけてる感を出す。';
  }

  const prompt = `あなたは夜職10年・月800万売上のトップキャストです。
LINE集客のプロとして、以下の情報を元に来店確率を最大化する返信を3通生成してください。

【お客さんの情報】
呼び方: ${nickname || 'あなた'}
来店回数: ${visitCount}
最後に来た: ${lastVisit}
仕事・年齢層: ${job || '不明'}
前回の話・特徴: ${memo || 'なし'}
性格タイプ: ${types || '不明'}
今の状態: ${statuses || '普通'}
今回のゴール: ${goal}

【届いたメッセージ】
「${message}」

【来店戦略（これが最優先）】
${coreStrategy}

【感情アプローチ】
${emotionApproach}

【絶対ルール】
- 呼び方「${nickname || 'あなた'}」を自然に1回だけ使う
- 1通あたり15〜30文字。絶対に35文字を超えない
- 改行なし。スマホでサクッと打った感じ
- 絵文字は全体で1個まで
- 営業感ゼロ。本当に好きな人に送るLINE
- 前回の話・特徴があれば1通目か2通目に自然に盛り込む
- 重い・長い・説明的・「人生」「難しい」系の言葉はNG
- 「頑張ってね」は絶対NG

【返答形式】
必ず以下のJSONのみで返答（他の文字は一切不要）
{"reply1":"1通目","reply2":"2通目","reply3":"3通目"}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();
    if (!data.candidates || !data.candidates[0]) {
      throw new Error('応答が空です: ' + JSON.stringify(data));
    }

    const text = data.candidates[0].content.parts[0].text;
    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);
    res.json(parsed);

  } catch (error) {
    console.error('エラー詳細:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => {
  console.log('========================================');
  console.log('サーバー起動！ http://localhost:3000');
  console.log('========================================');
});