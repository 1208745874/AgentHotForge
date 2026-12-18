import { Router } from "express";

import { getAllAnimes } from "../database/play_anime.js";

import { getTeasingsByAnimeId } from '../database/play_teasing.js'

import { getArticlesByAnimeId } from '../database/play_ariticle.js'


const router = Router()


//获取番剧信息
router.get("/anime", (req, res) => {
  try {
    const rows = getAllAnimes();
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});



//根据animeId获取相应吐槽
router.get("/teasing/:animeId", (req, res) => {
  try {
    const { animeId } = req.params;
    const teasings = getTeasingsByAnimeId(Number(animeId));

    if (!teasings) {
      return res.status(404).json({ success: false, error: "未找到该记录" });
    }
    
    res.json({ 
      success: true, 
      data: {
        ...teasings,
      } 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});


//根据animeId返回对应文章
router.get("/article/:animeId", (req, res) => {
  try {
    const { animeId } = req.params;
    const articles = getArticlesByAnimeId(Number(animeId));

    if (!articles) {
      return res.status(404).json({ success: false, error: "未找到该记录" });
    }
    
    res.json({ 
      success: true, 
      data: {
        ...articles,
      } 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});

export default router