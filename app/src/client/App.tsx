import { useEffect, useState } from 'react';
import { parseRoute, href, type Route } from './router';
import { useDone } from './progress';
import { useReading, resumePomo } from './lib/stores';
import { applyReading } from './lib/theme';
import { PomoDock } from './components/PomoDock';
import { Hub } from './pages/Hub';
import { Day } from './pages/Day';
import { Lesson } from './pages/Lesson';
import { Library } from './pages/Library';
import { Papers } from './pages/Papers';
import { Notes } from './pages/Notes';
import { Review } from './pages/Review';
import { Exam } from './pages/Exam';
import { Calc } from './pages/Calc';
import { Sim } from './pages/Sim';
import { Lab } from './pages/Lab';
import { Board } from './pages/Board';
import { Builder } from './pages/Builder';
import { Pomodoro } from './pages/Pomodoro';
import { Music } from './pages/Music';
import { Settings } from './pages/Settings';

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
  review: 'Ôn cấp tốc · Vật lí',
  exam: 'Chọn mục ôn · Vật lí',
  calc: 'Máy giải · Vật lí',
  sim: 'Băng thí nghiệm · Vật lí',
  lab: 'Phòng thí nghiệm · Vật lí',
  board: 'Bảng mạch · Vật lí',
  builder: 'Mạch tự dựng · Vật lí',
  pomodoro: 'Pomodoro · Vật lí',
  music: 'Nhạc nền · Vật lí',
  settings: 'Giao diện và dữ liệu · Vật lí',
  notfound: 'Không tìm thấy · Vật lí',
};

export function App() {
  const route = useRoute();
  const done = useDone();
  const reading = useReading();

  useEffect(() => applyReading(reading), [reading]);
  useEffect(() => resumePomo(), []);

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
    case 'review':
      page = <Review />;
      break;
    case 'exam':
      page = <Exam />;
      break;
    case 'calc':
      page = <Calc />;
      break;
    case 'sim':
      page = <Sim />;
      break;
    case 'lab':
      page = <Lab />;
      break;
    case 'board':
      page = <Board />;
      break;
    case 'builder':
      page = <Builder />;
      break;
    case 'pomodoro':
      page = <Pomodoro />;
      break;
    case 'music':
      page = <Music />;
      break;
    case 'settings':
      page = <Settings />;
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
            <a href={href.review()} aria-current={route.name === 'review' ? 'page' : undefined}>
              Ôn cấp tốc
            </a>
            <a href={href.exam()} aria-current={route.name === 'exam' ? 'page' : undefined}>
              Chọn mục ôn
            </a>
            <a href={href.calc()} aria-current={route.name === 'calc' ? 'page' : undefined}>
              Máy giải
            </a>
            <a href={href.sim()} aria-current={route.name === 'sim' ? 'page' : undefined}>
              Thí nghiệm
            </a>
            <a href={href.lab()} aria-current={route.name === 'lab' ? 'page' : undefined}>
              Phòng thí nghiệm
            </a>
            <a href={href.board()} aria-current={route.name === 'board' || route.name === 'builder' ? 'page' : undefined}>
              Bảng mạch
            </a>
            <a href={href.pomodoro()} aria-current={route.name === 'pomodoro' ? 'page' : undefined}>
              Pomodoro
            </a>
            <a href={href.music()} aria-current={route.name === 'music' ? 'page' : undefined}>
              Nhạc
            </a>
            <a href={href.settings()} aria-current={route.name === 'settings' ? 'page' : undefined}>
              Giao diện
            </a>
          </nav>
        </div>
      </header>
      <main id="main" className={route.name === 'lab' ? 'main main-wide' : 'main'}>
        {page}
      </main>
      <PomoDock />
      <footer className="foot">
        <span>Dữ liệu nằm trong trình duyệt của bạn. Chạy được khi không có mạng sau lần tải đầu.</span>
      </footer>
    </>
  );
}
