import { Link } from "react-router-dom";

function App() {
  return (
    <>
      <header>
        <nav>
          {/* <Link to="/sub-webpack-app">Sub Webpack App</Link> */}
          <Link to="/sub-react-app">Sub React App</Link>
          {/* <Link to="/test-sub-qiankun">Test Sub Qiankun</Link> */}
        </nav>
      </header>
      <main>
        <div id="subapp-viewport"></div>
      </main>
    </>
  );
}

export default App;
