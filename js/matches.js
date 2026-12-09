(function (global) {
  'use strict';

  const MATCHES = [
    // === COPA DO MUNDO ===
    {
      id: 'wc-2014-bra-ger',
      category: 'copa',
      competition: 'Copa do Mundo',
      year: 2014,
      stage: 'Semifinal',
      stadium: 'Mineirão, Belo Horizonte',
      home: { name: 'Brasil', code: 'BRA', primary: '#FFDF00', secondary: '#009C3B', text: '#0A2E1A' },
      away: { name: 'Alemanha', code: 'ALE', primary: '#F5F5F5', secondary: '#111111', text: '#111111' },
      homeScore: 1,
      awayScore: 7,
      scorers: {
        home: ['Oscar (90\')'],
        away: ['Müller (11\')', 'Klose (23\')', 'Kroos (24\', 26\')', 'Khedira (29\')', 'Schürrle (69\', 79\')']
      },
      fact: 'A Alemanha marcou 4 gols em um intervalo de apenas 6 minutos no primeiro tempo, no famoso "Mineiraço".'
    },
    {
      id: 'wc-2022-arg-fra',
      category: 'copa',
      competition: 'Copa do Mundo',
      year: 2022,
      stage: 'Final',
      note: 'Placar após prorrogação (antes dos pênaltis)',
      stadium: 'Estádio Lusail, Catar',
      home: { name: 'Argentina', code: 'ARG', primary: '#75AADB', secondary: '#FFFFFF', text: '#0B2545' },
      away: { name: 'França', code: 'FRA', primary: '#002395', secondary: '#ED2939', text: '#FFFFFF' },
      homeScore: 3,
      awayScore: 3,
      scorers: {
        home: ['Messi (23\', 108\')', 'Di María (36\')'],
        away: ['Mbappé (80\', 81\', 118\')']
      },
      fact: 'Considerada por muitos a maior final da história das Copas, terminou decidida nos pênaltis a favor da Argentina (4–2).'
    },
    {
      id: 'wc-2002-bra-ger',
      category: 'copa',
      competition: 'Copa do Mundo',
      year: 2002,
      stage: 'Final',
      stadium: 'Estádio Internacional de Yokohama, Japão',
      home: { name: 'Brasil', code: 'BRA', primary: '#FFDF00', secondary: '#009C3B', text: '#0A2E1A' },
      away: { name: 'Alemanha', code: 'ALE', primary: '#F5F5F5', secondary: '#111111', text: '#111111' },
      homeScore: 2,
      awayScore: 0,
      scorers: {
        home: ['Ronaldo (67\', 79\')'],
        away: []
      },
      fact: 'Com dois gols de Ronaldo Fenômeno no segundo tempo, o Brasil conquistou o pentacampeonato mundial.'
    },
    {
      id: 'wc-1970-bra-ita',
      category: 'copa',
      competition: 'Copa do Mundo',
      year: 1970,
      stage: 'Final',
      stadium: 'Estádio Azteca, Cidade do México',
      home: { name: 'Brasil', code: 'BRA', primary: '#FFDF00', secondary: '#009C3B', text: '#0A2E1A' },
      away: { name: 'Itália', code: 'ITA', primary: '#0066B2', secondary: '#FFFFFF', text: '#FFFFFF' },
      homeScore: 4,
      awayScore: 1,
      scorers: {
        home: ['Pelé (18\')', 'Gérson (66\')', 'Jairzinho (71\')', 'Carlos Alberto (86\')'],
        away: ['Boninsegna (37\')']
      },
      fact: 'O quarto gol, finalizado por Carlos Alberto Torres após passe de Pelé, é um dos mais icônicos da história do futebol.'
    },
    {
      id: 'wc-1998-fra-bra',
      category: 'copa',
      competition: 'Copa do Mundo',
      year: 1998,
      stage: 'Final',
      stadium: 'Stade de France, Saint-Denis',
      home: { name: 'França', code: 'FRA', primary: '#002395', secondary: '#ED2939', text: '#FFFFFF' },
      away: { name: 'Brasil', code: 'BRA', primary: '#FFDF00', secondary: '#009C3B', text: '#0A2E1A' },
      homeScore: 3,
      awayScore: 0,
      scorers: {
        home: ['Zidane (27\', 45+1\')', 'Petit (90+3\')'],
        away: []
      },
      fact: 'Zinedine Zidane marcou dois gols de cabeça no primeiro tempo e garantiu o primeiro título mundial da França.'
    },
    {
      id: 'wc-2014-esp-ned',
      category: 'copa',
      competition: 'Copa do Mundo',
      year: 2014,
      stage: 'Fase de Grupos',
      stadium: 'Arena Fonte Nova, Salvador',
      home: { name: 'Espanha', code: 'ESP', primary: '#AA151B', secondary: '#F1BF00', text: '#FFFFFF' },
      away: { name: 'Holanda', code: 'HOL', primary: '#FF6600', secondary: '#FFFFFF', text: '#FFFFFF' },
      homeScore: 1,
      awayScore: 5,
      scorers: {
        home: ['Xabi Alonso (27\')'],
        away: ['Van Persie (44\', 72\')', 'Robben (53\', 80\')', 'De Vrij (64\')']
      },
      fact: 'Na reedição da final de 2010, Van Persie fez o lendário gol de peixinho "voador" para iniciar a virada holandesa.'
    },
    {
      id: 'wc-1950-bra-uru',
      category: 'copa',
      competition: 'Copa do Mundo',
      year: 1950,
      stage: 'Fase Final (Decisão)',
      stadium: 'Maracanã, Rio de Janeiro',
      home: { name: 'Brasil', code: 'BRA', primary: '#FFDF00', secondary: '#009C3B', text: '#0A2E1A' },
      away: { name: 'Uruguai', code: 'URU', primary: '#5CBFEB', secondary: '#111111', text: '#0B2545' },
      homeScore: 1,
      awayScore: 2,
      scorers: {
        home: ['Friaça (47\')'],
        away: ['Schiaffino (66\')', 'Ghiggia (79\')']
      },
      fact: 'O "Maracanaço": diante de quase 200 mil pessoas, o Brasil precisava apenas de um empate, mas sofreu a virada.'
    },
    {
      id: 'wc-1982-ita-bra',
      category: 'copa',
      competition: 'Copa do Mundo',
      year: 1982,
      stage: 'Segunda Fase',
      stadium: 'Estádio Sarrià, Barcelona',
      home: { name: 'Itália', code: 'ITA', primary: '#0066B2', secondary: '#FFFFFF', text: '#FFFFFF' },
      away: { name: 'Brasil', code: 'BRA', primary: '#FFDF00', secondary: '#009C3B', text: '#0A2E1A' },
      homeScore: 3,
      awayScore: 2,
      scorers: {
        home: ['Paolo Rossi (5\', 25\', 74\')'],
        away: ['Sócrates (12\')', 'Falcão (68\')']
      },
      fact: 'A "Tragédia do Sarrià": Paolo Rossi anotou um hat-trick e eliminou uma das seleções brasileiras mais encantadoras.'
    },
    {
      id: 'wc-2018-fra-cro',
      category: 'copa',
      competition: 'Copa do Mundo',
      year: 2018,
      stage: 'Final',
      stadium: 'Estádio Lujniki, Moscou',
      home: { name: 'França', code: 'FRA', primary: '#002395', secondary: '#ED2939', text: '#FFFFFF' },
      away: { name: 'Croácia', code: 'CRO', primary: '#E21A22', secondary: '#FFFFFF', text: '#FFFFFF' },
      homeScore: 4,
      awayScore: 2,
      scorers: {
        home: ['Mandžukić (18\' contra)', 'Griezmann (38\')', 'Pogba (59\')', 'Mbappé (65\')'],
        away: ['Perišić (28\')', 'Mandžukić (69\')']
      },
      fact: 'Foi a final de Copa com mais gols desde 1966, coroando a França bicampeã mundial com Mbappé ainda adolescente.'
    },

    // === CHAMPIONS LEAGUE ===
    {
      id: 'ucl-2017-bar-psg',
      category: 'champions',
      competition: 'Champions League',
      year: 2017,
      stage: 'Oitavas de Final (Volta)',
      stadium: 'Camp Nou, Barcelona',
      home: { name: 'Barcelona', code: 'BAR', primary: '#A50044', secondary: '#004D98', text: '#FFFFFF' },
      away: { name: 'PSG', code: 'PSG', primary: '#004170', secondary: '#DA291C', text: '#FFFFFF' },
      homeScore: 6,
      awayScore: 1,
      scorers: {
        home: ['Suárez (3\')', 'Kurzawa (40\' contra)', 'Messi (50\')', 'Neymar (88\', 90+1\')', 'Sergi Roberto (90+5\')'],
        away: ['Cavani (62\')']
      },
      fact: 'A histórica "La Remontada": após perder por 4–0 na ida, o Barça marcou 3 gols nos minutos finais para avançar.'
    },
    {
      id: 'ucl-2019-liv-bar',
      category: 'champions',
      competition: 'Champions League',
      year: 2019,
      stage: 'Semifinal (Volta)',
      stadium: 'Anfield, Liverpool',
      home: { name: 'Liverpool', code: 'LIV', primary: '#C8102E', secondary: '#F6EB61', text: '#FFFFFF' },
      away: { name: 'Barcelona', code: 'BAR', primary: '#A50044', secondary: '#004D98', text: '#FFFFFF' },
      homeScore: 4,
      awayScore: 0,
      scorers: {
        home: ['Origi (7\', 79\')', 'Wijnaldum (54\', 56\')'],
        away: []
      },
      fact: 'Depois de perder por 3–0 na Espanha, o Liverpool virou o confronto em Anfield com o famoso escanteio rápido de Alexander-Arnold.'
    },
    {
      id: 'ucl-2020-bar-bay',
      category: 'champions',
      competition: 'Champions League',
      year: 2020,
      stage: 'Quartas de Final',
      stadium: 'Estádio da Luz, Lisboa',
      home: { name: 'Barcelona', code: 'BAR', primary: '#A50044', secondary: '#004D98', text: '#FFFFFF' },
      away: { name: 'Bayern de Munique', code: 'BAY', primary: '#DC052D', secondary: '#FFFFFF', text: '#FFFFFF' },
      homeScore: 2,
      awayScore: 8,
      scorers: {
        home: ['Alaba (7\' contra)', 'Suárez (57\')'],
        away: ['Müller (4\', 31\')', 'Perišić (22\')', 'Gnabry (27\')', 'Kimmich (63\')', 'Lewandowski (82\')', 'Coutinho (85\', 89\')']
      },
      fact: 'Em jogo único na bolha de Lisboa, o Bayern aplicou uma goleada avassaladora com dois gols de Philippe Coutinho no fim.'
    },
    {
      id: 'ucl-2005-mil-liv',
      category: 'champions',
      competition: 'Champions League',
      year: 2005,
      stage: 'Final',
      note: 'Placar após prorrogação (antes dos pênaltis)',
      stadium: 'Estádio Olímpico Atatürk, Istambul',
      home: { name: 'Milan', code: 'MIL', primary: '#FB090B', secondary: '#111111', text: '#FFFFFF' },
      away: { name: 'Liverpool', code: 'LIV', primary: '#C8102E', secondary: '#F6EB61', text: '#FFFFFF' },
      homeScore: 3,
      awayScore: 3,
      scorers: {
        home: ['Maldini (1\')', 'Crespo (39\', 44\')'],
        away: ['Gerrard (54\')', 'Šmicer (56\')', 'Xabi Alonso (60\')']
      },
      fact: 'O "Milagre de Istambul": o Liverpool perdia por 3–0 no intervalo, empatou em 6 minutos e venceu nos pênaltis.'
    },
    {
      id: 'ucl-2017-juv-rma',
      category: 'champions',
      competition: 'Champions League',
      year: 2017,
      stage: 'Final',
      stadium: 'Principality Stadium, Cardiff',
      home: { name: 'Juventus', code: 'JUV', primary: '#F5F5F5', secondary: '#111111', text: '#111111' },
      away: { name: 'Real Madrid', code: 'RMA', primary: '#FFFFFF', secondary: '#FEBE10', text: '#1A1A2E' },
      homeScore: 1,
      awayScore: 4,
      scorers: {
        home: ['Mandžukić (27\')'],
        away: ['Cristiano Ronaldo (20\', 64\')', 'Casemiro (61\')', 'Asensio (90\')']
      },
      fact: 'Mandžukić marcou um golaço de bicicleta no 1º tempo, mas o Real Madrid dominou a etapa final e levou o bi seguido.'
    },
    {
      id: 'ucl-2018-rma-liv',
      category: 'champions',
      competition: 'Champions League',
      year: 2018,
      stage: 'Final',
      stadium: 'Estádio Olímpico de Kiev, Ucrânia',
      home: { name: 'Real Madrid', code: 'RMA', primary: '#FFFFFF', secondary: '#FEBE10', text: '#1A1A2E' },
      away: { name: 'Liverpool', code: 'LIV', primary: '#C8102E', secondary: '#F6EB61', text: '#FFFFFF' },
      homeScore: 3,
      awayScore: 1,
      scorers: {
        home: ['Benzema (51\')', 'Bale (64\', 83\')'],
        away: ['Mané (55\')']
      },
      fact: 'Marcada pelo golaço de bicicleta de Gareth Bale e pelas falhas do goleiro Karius, deu ao Real o 13º título europeu.'
    },
    {
      id: 'ucl-2023-mci-rma',
      category: 'champions',
      competition: 'Champions League',
      year: 2023,
      stage: 'Semifinal (Volta)',
      stadium: 'Etihad Stadium, Manchester',
      home: { name: 'Manchester City', code: 'MCI', primary: '#6CABDD', secondary: '#1C2C5B', text: '#0B1D3A' },
      away: { name: 'Real Madrid', code: 'RMA', primary: '#FFFFFF', secondary: '#FEBE10', text: '#1A1A2E' },
      homeScore: 4,
      awayScore: 0,
      scorers: {
        home: ['Bernardo Silva (23\', 37\')', 'Akanji (76\')', 'Julián Álvarez (90+1\')'],
        away: []
      },
      fact: 'Com atuação impecável do time de Pep Guardiola, o City atropelou o Real Madrid rumo ao seu primeiro título da Champions.'
    },
    {
      id: 'ucl-2024-bvb-rma',
      category: 'champions',
      competition: 'Champions League',
      year: 2024,
      stage: 'Final',
      stadium: 'Estádio de Wembley, Londres',
      home: { name: 'Borussia Dortmund', code: 'BVB', primary: '#FDE100', secondary: '#111111', text: '#111111' },
      away: { name: 'Real Madrid', code: 'RMA', primary: '#FFFFFF', secondary: '#FEBE10', text: '#1A1A2E' },
      homeScore: 0,
      awayScore: 2,
      scorers: {
        home: [],
        away: ['Carvajal (74\')', 'Vinícius Júnior (83\')']
      },
      fact: 'Após sofrer pressão alemã no 1º tempo, o Real Madrid foi letal no fim e levantou sua 15ª taça da Champions.'
    },

    // === LIBERTADORES ===
    {
      id: 'lib-2019-fla-riv',
      category: 'libertadores',
      competition: 'Copa Libertadores',
      year: 2019,
      stage: 'Final',
      stadium: 'Estádio Monumental, Lima',
      home: { name: 'Flamengo', code: 'FLA', primary: '#C52613', secondary: '#111111', text: '#FFFFFF' },
      away: { name: 'River Plate', code: 'RIV', primary: '#FFFFFF', secondary: '#D51920', text: '#111111' },
      homeScore: 2,
      awayScore: 1,
      scorers: {
        home: ['Gabigol (89\', 90+2\')'],
        away: ['Rafael Borré (14\')']
      },
      fact: 'Na primeira final única da Libertadores, Gabigol virou o jogo nos acréscimos e encerrou jejum de 38 anos do Flamengo.'
    },
    {
      id: 'lib-2021-pal-fla',
      category: 'libertadores',
      competition: 'Copa Libertadores',
      year: 2021,
      stage: 'Final',
      note: 'Placar após prorrogação',
      stadium: 'Estádio Centenario, Montevidéu',
      home: { name: 'Palmeiras', code: 'PAL', primary: '#006437', secondary: '#FFFFFF', text: '#FFFFFF' },
      away: { name: 'Flamengo', code: 'FLA', primary: '#C52613', secondary: '#111111', text: '#FFFFFF' },
      homeScore: 2,
      awayScore: 1,
      scorers: {
        home: ['Raphael Veiga (5\')', 'Deyverson (95\')'],
        away: ['Gabigol (72\')']
      },
      fact: 'Deyverson aproveitou vacilo na saída de bola na prorrogação para garantir o tricampeonato do Palmeiras.'
    },
    {
      id: 'lib-2023-boc-flu',
      category: 'libertadores',
      competition: 'Copa Libertadores',
      year: 2023,
      stage: 'Final',
      note: 'Placar após prorrogação',
      stadium: 'Maracanã, Rio de Janeiro',
      home: { name: 'Boca Juniors', code: 'BOC', primary: '#003893', secondary: '#F7B500', text: '#FFFFFF' },
      away: { name: 'Fluminense', code: 'FLU', primary: '#8A1538', secondary: '#00613C', text: '#FFFFFF' },
      homeScore: 1,
      awayScore: 2,
      scorers: {
        home: ['Advíncula (72\')'],
        away: ['Germán Cano (36\')', 'John Kennedy (99\')']
      },
      fact: 'Com um chutaço de John Kennedy na prorrogação em pleno Maracanã, o Fluminense conquistou sua primeira Libertadores.'
    },
    {
      id: 'lib-2024-cam-bot',
      category: 'libertadores',
      competition: 'Copa Libertadores',
      year: 2024,
      stage: 'Final',
      stadium: 'Monumental de Núñez, Buenos Aires',
      home: { name: 'Atlético-MG', code: 'CAM', primary: '#111111', secondary: '#FFFFFF', text: '#FFFFFF' },
      away: { name: 'Botafogo', code: 'BOT', primary: '#181818', secondary: '#FFFFFF', text: '#FFFFFF' },
      homeScore: 1,
      awayScore: 3,
      scorers: {
        home: ['Eduardo Vargas (47\')'],
        away: ['Luiz Henrique (35\')', 'Alex Telles (44\')', 'Júnior Santos (90+7\')']
      },
      fact: 'Mesmo com um jogador expulso logo aos 2 minutos, o Botafogo superou o Galo e conquistou a Glória Eterna inédita.'
    },
    {
      id: 'lib-2019-fla-gre',
      category: 'libertadores',
      competition: 'Copa Libertadores',
      year: 2019,
      stage: 'Semifinal (Volta)',
      stadium: 'Maracanã, Rio de Janeiro',
      home: { name: 'Flamengo', code: 'FLA', primary: '#C52613', secondary: '#111111', text: '#FFFFFF' },
      away: { name: 'Grêmio', code: 'GRE', primary: '#0D80BF', secondary: '#111111', text: '#FFFFFF' },
      homeScore: 5,
      awayScore: 0,
      scorers: {
        home: ['Bruno Henrique (42\')', 'Gabigol (46\', 56\')', 'Pablo Marí (67\')', 'Rodrigo Caio (71\')'],
        away: []
      },
      fact: 'Após empatar em 1–1 em Porto Alegre, o Flamengo de Jorge Jesus deu um show no Maracanã com goleada histórica.'
    },
    {
      id: 'lib-2005-sao-cap',
      category: 'libertadores',
      competition: 'Copa Libertadores',
      year: 2005,
      stage: 'Final (Volta)',
      stadium: 'Estádio do Morumbi, São Paulo',
      home: { name: 'São Paulo', code: 'SAO', primary: '#E31B23', secondary: '#111111', text: '#FFFFFF' },
      away: { name: 'Athletico-PR', code: 'CAP', primary: '#C8102E', secondary: '#111111', text: '#FFFFFF' },
      homeScore: 4,
      awayScore: 0,
      scorers: {
        home: ['Amoroso (16\')', 'Fabão (52\')', 'Luizão (70\')', 'Diego Tardelli (89\')'],
        away: []
      },
      fact: 'Na primeira final brasileira da história da Libertadores, o São Paulo goleou no Morumbi e se tornou o primeiro tri do país.'
    },
    {
      id: 'lib-2012-cor-boc',
      category: 'libertadores',
      competition: 'Copa Libertadores',
      year: 2012,
      stage: 'Final (Volta)',
      stadium: 'Estádio do Pacaembu, São Paulo',
      home: { name: 'Corinthians', code: 'COR', primary: '#F5F5F5', secondary: '#111111', text: '#111111' },
      away: { name: 'Boca Juniors', code: 'BOC', primary: '#003893', secondary: '#F7B500', text: '#FFFFFF' },
      homeScore: 2,
      awayScore: 0,
      scorers: {
        home: ['Emerson Sheik (53\', 72\')'],
        away: []
      },
      fact: 'Com dois gols de Emerson Sheik, o Corinthians conquistou a Libertadores de forma invicta.'
    },

    // === FUTEBOL BRASILEIRO ===
    {
      id: 'bra-2011-san-fla',
      category: 'brasil',
      competition: 'Campeonato Brasileiro',
      year: 2011,
      stage: '12ª Rodada',
      stadium: 'Vila Belmiro, Santos',
      home: { name: 'Santos', code: 'SAN', primary: '#F8F8F8', secondary: '#111111', text: '#111111' },
      away: { name: 'Flamengo', code: 'FLA', primary: '#C52613', secondary: '#111111', text: '#FFFFFF' },
      homeScore: 4,
      awayScore: 5,
      scorers: {
        home: ['Borges (4\', 15\')', 'Neymar (25\', 50\')'],
        away: ['Ronaldinho Gaúcho (28\', 67\', 80\')', 'Thiago Neves (31\')', 'Deivid (43\')']
      },
      fact: 'Jogo inesquecível com o gol Puskás de Neymar, falta por baixo da barreira de Ronaldinho e virada épica na Vila.'
    },
    {
      id: 'bra-2023-bot-pal',
      category: 'brasil',
      competition: 'Campeonato Brasileiro',
      year: 2023,
      stage: '31ª Rodada',
      stadium: 'Estádio Nilton Santos, Rio de Janeiro',
      home: { name: 'Botafogo', code: 'BOT', primary: '#181818', secondary: '#FFFFFF', text: '#FFFFFF' },
      away: { name: 'Palmeiras', code: 'PAL', primary: '#006437', secondary: '#FFFFFF', text: '#FFFFFF' },
      homeScore: 3,
      awayScore: 4,
      scorers: {
        home: ['Eduardo (21\')', 'Tchê Tchê (30\')', 'Júnior Santos (36\')'],
        away: ['Endrick (49\', 84\')', 'Flaco López (89\')', 'Murilo (90+9\')']
      },
      fact: 'O Botafogo abriu 3–0 no 1º tempo, mas Endrick comandou uma virada histórica que mudou o rumo do Brasileirão 2023.'
    },
    {
      id: 'bra-2011-cru-cam',
      category: 'brasil',
      competition: 'Campeonato Brasileiro',
      year: 2011,
      stage: '38ª Rodada',
      stadium: 'Arena do Jacaré, Sete Lagoas',
      home: { name: 'Cruzeiro', code: 'CRU', primary: '#003DA5', secondary: '#FFFFFF', text: '#FFFFFF' },
      away: { name: 'Atlético-MG', code: 'CAM', primary: '#111111', secondary: '#FFFFFF', text: '#FFFFFF' },
      homeScore: 6,
      awayScore: 1,
      scorers: {
        home: ['Roger (8\')', 'Leandro Guerreiro (28\')', 'Anselmo Ramon (33\')', 'Fabrício (45\')', 'Wellington Paulista (56\')', 'Everton (90\')'],
        away: ['Réver (61\')']
      },
      fact: 'Ameaçado de rebaixamento na última rodada, o Cruzeiro goleou o maior rival e se salvou com folga.'
    },
    {
      id: 'bra-2015-cor-sao',
      category: 'brasil',
      competition: 'Campeonato Brasileiro',
      year: 2015,
      stage: '36ª Rodada',
      stadium: 'Arena Corinthians, São Paulo',
      home: { name: 'Corinthians', code: 'COR', primary: '#F5F5F5', secondary: '#111111', text: '#111111' },
      away: { name: 'São Paulo', code: 'SAO', primary: '#E31B23', secondary: '#111111', text: '#FFFFFF' },
      homeScore: 6,
      awayScore: 1,
      scorers: {
        home: ['Bruno Henrique (26\')', 'Romero (28\', 63\')', 'Edu Dracena (45\')', 'Lucca (60\')', 'Cristian (75\')'],
        away: ['Carlinhos (69\')']
      },
      fact: 'Já campeão brasileiro, o Corinthians escalou um time reserva no dia da entrega da taça e goleou o rival.'
    },
    {
      id: 'bra-2015-gre-int',
      category: 'brasil',
      competition: 'Campeonato Brasileiro',
      year: 2015,
      stage: '17ª Rodada',
      stadium: 'Arena do Grêmio, Porto Alegre',
      home: { name: 'Grêmio', code: 'GRE', primary: '#0D80BF', secondary: '#111111', text: '#FFFFFF' },
      away: { name: 'Internacional', code: 'INT', primary: '#D91920', secondary: '#FFFFFF', text: '#FFFFFF' },
      homeScore: 5,
      awayScore: 0,
      scorers: {
        home: ['Giuliano (36\')', 'Luan (43\', 48\')', 'Fernandinho (76\')', 'Réver (83\' contra)'],
        away: []
      },
      fact: 'O Gre-Nal 407 ficou marcado como a maior goleada da história recente do clássico gaúcho no Brasileirão.'
    },
    {
      id: 'cdb-2014-cam-fla',
      category: 'copabr',
      competition: 'Copa do Brasil',
      year: 2014,
      stage: 'Semifinal (Volta)',
      stadium: 'Mineirão, Belo Horizonte',
      home: { name: 'Atlético-MG', code: 'CAM', primary: '#111111', secondary: '#FFFFFF', text: '#FFFFFF' },
      away: { name: 'Flamengo', code: 'FLA', primary: '#C52613', secondary: '#111111', text: '#FFFFFF' },
      homeScore: 4,
      awayScore: 1,
      scorers: {
        home: ['Carlos (41\')', 'Maicosuel (57\')', 'Dátolo (80\')', 'Luan (84\')'],
        away: ['Everton (34\')']
      },
      fact: 'Depois de perder por 2–0 na ida e sair atrás no Mineirão, o Galo virou o confronto de forma épica rumo ao título.'
    }
  ];

  global.QualPlacar = global.QualPlacar || {};
  global.QualPlacar.MATCHES = MATCHES;
})(window);
