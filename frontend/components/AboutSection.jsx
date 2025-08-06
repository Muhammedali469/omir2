import React from "react";
import "./AboutSection.css";

function AboutSection() {
  return (
    <section className="about-section">
      <div className="about-container">
        <div className="about-header">
          <h2>Tolyk Өмір қайырымдылық қоры туралы</h2>
          <p>
            Біз әр адамға толыққанды және сапалы өмір сүру мүмкіндігін беруге
            тырысамыз
          </p>
        </div>

        <div className="about-grid">
          <div className="about-card">
            <div className="card-icon">🏥</div>
            <h3>Медициналық көмек</h3>
            <p>
              Ауыр аурулармен күресіп жатқан адамдарға емдеу алуға көмек
              көрсетеміз
            </p>
          </div>
          

          <div className="about-card">
            <div className="card-icon">👨‍👩‍👧‍👦</div>
            <h3>Отбасылық қолдау</h3>
            <p>
              Қиын жағдайға тап болған отбасыларға материалдық және моральдық
              көмек береміз
            </p>
          </div>

          <div className="about-card">
            <div className="card-icon">🎓</div>
            <h3>Білім беру</h3>
            <p>
              Қажеттілігі бар балаларға білім алу үшін қажетті заттармен
              қамтамасыз етеміз
            </p>
          </div>

          <div className="about-card">
            <div className="card-icon">🤝</div>
            <h3>Әлеуметтік қолдау</h3>
            <p>Қоғамның әлсіз тобындағы адамдарға кешенді көмек көрсетеміз</p>
          </div>
        </div>

        <div className="stats-section">
          <div className="stat-item">
            <div className="stat-number">1000+</div>
            <div className="stat-label">Көмек алған адам</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">500+</div>
            <div className="stat-label">Аяқталған жоба</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">₸50M+</div>
            <div className="stat-label">Жиналған қаражат</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">24/7</div>
            <div className="stat-label">Қолдау қызметі</div>
          </div>
        </div>

        <div className="mission-section">
          <div className="mission-content">
            <h3>Біздің миссиямыз</h3>
            <p>
              "Tolyk Өмір" қайырымдылық қоры Қазақстандағы әр адамның толыққанды
              өмір сүру құқығын қамтамасыз ету үшін құрылған. Біз медициналық
              көмек, білім беру, әлеуметтік қолдау және басқа да маңызды
              салаларда көмекке мұқтаж адамдарға қол ұшын береміз.
            </p>
            <div className="mission-values">
              <div className="value-item">
                <strong>Адалдық</strong> - Біз жұмысымызда ашық және адал болуға
                тырысамыз
              </div>
              <div className="value-item">
                <strong>Жауапкершілік</strong> - Әр қаржы теңгесін мақсатты
                түрде жұмсаймыз
              </div>
              <div className="value-item">
                <strong>Сенім</strong> - Біз адамдардың сенімін ақтауға
                тырысамыз
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutSection;
