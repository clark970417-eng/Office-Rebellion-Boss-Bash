
import { ABAO_QUOTES } from "../constants/quotes";

export const getBossTaunt = async (situation: string): Promise<string> => {
  // 隨機選取一句阿寶語錄
  const randomIndex = Math.floor(Math.random() * ABAO_QUOTES.length);
  const taunt = ABAO_QUOTES[randomIndex];

  // 模擬異步行為（可選，為了保持原本的 API 結構）
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(taunt);
    }, 100);
  });
};
