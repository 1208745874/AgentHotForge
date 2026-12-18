//bangumi
export interface Anime{
    id: number,
    name_cn: string,
    created_at: string,
    score:number
}

export interface Teasing {
  id: number;
  content: string;
  anime_id: number;
}


//bilibili
export interface Video {
  aid: number;
  bvid: string;
  title: string;
  anime_id: number;
}

export interface Comment {
  id: number;
  content: string;
  video_aid: number;
}

//知乎
export interface Article {
  id: number;
  title: string;
  content: string;
  anime_id: number;
  comment_count: number;
}

