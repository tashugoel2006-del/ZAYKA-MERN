import { useEffect, useState } from "react";

const cache = {}; // each photo is looked up only once

function findPhoto(page) {
  cache[page] ??= fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(page))
    .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
    .then((data) => data.originalimage?.source || data.thumbnail?.source);
  return cache[page];
}

// Shows the image URL if there is one, otherwise the Wikipedia photo
export default function WikiImage({ src, wiki, alt }) {
  const [photo, setPhoto] = useState(src || "");

  useEffect(() => {
    let active = true;
    setPhoto(src || "");
    if (!src && wiki) {
      findPhoto(wiki)
        .then((url) => active && setPhoto(url || ""))
        .catch(() => delete cache[wiki]);
    }
    return () => { active = false; };
  }, [src, wiki]);

  return <img src={photo || undefined} alt={alt} />;
}
