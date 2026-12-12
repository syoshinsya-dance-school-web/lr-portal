export const SAITAMA_VIDEO_URL = 'https://lr-video-automation-prod.lr-video-automation-worker.workers.dev/teacher';

/** Only the repository setting can switch the entry. URLs/query/storage never enable it. */
export function videoSubmissionItems(items, settings) {
  const branches = [settings?.saitamaEnabled === true && '埼玉', settings?.osakaEnabled === true && '大阪', settings?.tokyoEnabled === true && '東京', settings?.chibaEnabled === true && '千葉', settings?.aichiEnabled === true && '愛知', settings?.kyotoEnabled === true && '京都', settings?.hyogoEnabled === true && '兵庫', settings?.fukuokaEnabled === true && '福岡'].filter(Boolean);
  if (!branches.length) return items;
  const names = branches.join('・');
  return items.flatMap(item => item.id !== 't-2' ? [item] : [
    {id:'t-2-saitama',badgeColor:'#dc2626',title:`${names}の動画提出`,desc:'Googleログイン不要。支部・講師・担当クラスを選んで提出',type:'link',url:SAITAMA_VIDEO_URL},
    ...(branches.length === 8 ? [] : [{...item,badgeColor:'#c2410c',title:'【提出】その他の支部のレッスン動画',desc:`${names}以外は、これまでの動画提出フォームへ`}]),
  ]);
}
