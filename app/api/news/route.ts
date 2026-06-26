import { XMLParser } from "fast-xml-parser";

export async function GET() {
  try {
    const response = await fetch(
      "https://feeds.bbci.co.uk/news/technology/rss.xml",
      {
        cache: "no-store",
      }
    );

    const xml = await response.text();

    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: "",
    });

    const json = parser.parse(xml);

    const items = json.rss.channel.item;

    const articles = items.slice(0, 5).map((item: any) => {
      let image = null;

      if (item["media:thumbnail"]) {
        image = item["media:thumbnail"].url;
      } else if (item["media:content"]) {
        image = item["media:content"].url;
      }

      return {
        title: item.title,
        link: item.link,
        image,
        source: "BBC Technology",
      };
    });

    return Response.json({
      articles,
    });

  } catch (error) {
    console.error("News API Error:", error);

    return Response.json(
      {
        articles: [],
        error: "Failed to fetch news",
      },
      {
        status: 500,
      }
    );
  }
}