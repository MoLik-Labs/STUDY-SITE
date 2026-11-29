import { useEffect, useState } from 'react';
import { parseRoute, href, type Route } from './router';
import { useDone } from './progress';
import { Hub } from './pages/Hub';
import { Day } from './pages/Day';
import { Lesson } from './pages/Lesson';
import { Library } from './pages/Library';
import { Papers } from './pages/Papers';
import { Notes } from './pages/Notes';

function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash));
  useEffect(() => {
    const onHash = () => {
      setRoute(parseRoute(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return route;
}

const TITLES: Record<Route['name'], string> = {
  hub: 'Vật lí',
  day: 'Ngày học · Vật lí',
  lesson: 'Bài học · Vật lí',
  library: 'Thư viện bài giảng · Vật lí',
  papers: 'Ngân hàng đề · Vật lí',
  notes: 'Sổ tay công thức · Vật lí',
  notfound: 'Không tìm thấy · Vật lí',
};

export function App() {
  const route = useRoute();
  const done = useDone();

  useEffect(() => {
    document.title = TITLES[route.name];
  }, [route]);

  let page;
  switch (route.name) {
    case 'hub':
      page = <Hub done={done} />;
      break;
    case 'day':
      page = <Day day={route.day} done={done} />;
      break;
    case 'lesson':
      page = <Lesson day={route.day} session={route.session} done={done} />;
      break;
    case 'library':
      page = <Library />;
      break;
    case 'papers':
      page = <Papers />;
      break;
    case 'notes':
      page = <Notes />;
      break;
    default:
      page = (
        <section className="page">
          <h1>Không tìm thấy trang</h1>
          <p>
            <a href={href.hub()}>Về trang Vật lí</a>
          </p>
        </section>
      );
  }

  return (
    <>
      <a className="skip" href="#main">
        Tới nội dung chính
      </a>
      <header className="top">
        <div className="top-in">
          <a className="brand" href={href.hub()}>
            Vật lí
          </a>
          <nav className="nav" aria-label="Điều hướng chính">
            <a href={href.hub()} aria-current={route.name === 'hub' ? 'page' : undefined}>
              Lộ trình
            </a>
            <a href={href.library()} aria-current={route.name === 'library' ? 'page' : undefined}>
              Thư viện
            </a>
            <a href={href.papers()} aria-current={route.name === 'papers' ? 'page' : undefined}>
              Đề
            </a>
            <a href={href.notes()} aria-current={route.name === 'notes' ? 'page' : undefined}>
              Công thức
            </a>
          </nav>
        </div>
      </header>
      <main id="main" className="main">
        {page}
      </main>
      <footer className="foot">
        <span>Dữ liệu nằm trong trình duyệt của bạn. Chạy được khi không có mạng sau lần tải đầu.</span>
      </footer>
    </>
  );
}
