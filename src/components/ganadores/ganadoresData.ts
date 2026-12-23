import jeremias from '../../assets/participantes/jeremias ganador.png';
import pepeypepo from '../../assets/participantes/pepeypepo.png';
import yeyemi from '../../assets/participantes/yeyemi.png';
import tlapa from '../../assets/participantes/tlapa.png';
import brunoganador from '../../assets/participantes/brunoganador.png';
import ewin from '../../assets/participantes/ewin.jpeg';
import pepeganador from '../../assets/participantes/pepeganador.png';
import kikeganadorwhole from '../../assets/participantes/kikeganadorwhole.png';
import kikegandorpike from '../../assets/participantes/kikegandorpike.png';
import inene from '../../assets/participantes/inene.png';
import rororaganador from '../../assets/participantes/rororaganador.png';
import ieneneilse from '../../assets/participantes/ieneneilse.png';

export interface Winner {
  category: string;
  name: string;
  comentarios: string[];
  photo: string;
}

export interface Edition {
  id: string;
  name: string;
  sarrozoDelAnio: Winner;
  categories: Winner[];
}

export const ganadoresData: Edition[] = [
  {
    id: '2025',
    name: 'Edición 2025',

    sarrozoDelAnio: {
      category: 'SARROZO DEL AÑO',
      name: 'SARROZO DEL AÑO',
      comentarios: [
        'se lo merece mi niño.',
        'soy fan firmame la polla porfa tira paro.',
        'Jeremaya sprinfil tope de gama 100%.'
      ],
      photo: jeremias
    },

    categories: [
      {
        category: 'GAGA DEL AÑO',
        name: 'Pepe y Pepo',
        photo: pepeypepo,
        comentarios: [
          'Lo de Pepe es historia.',
          'Mira cualquier clip del pepo y sabrás por que si.',
          'El Jose es un Gaga 100%.'
        ]
      },
      {
        category: 'GOONER DEL AÑO',
        name: 'JEREMIAS',
        comentarios: [
          'No tengo dudas.',
          '2 d cada 3 cosas q dice son de goonear.',
          'en esta no hay competencia.'
        ],
        photo: yeyemi
      },
      {
        category: 'FICHAJE DEL AÑO',
        name: 'TLAPA',
        comentarios: [
          'ay mi tlapita como te quiero.',
          'Muy chill el tlapita.',
          'pq que me erizo dandole el voto a juanmota y a una vieja canw.'
        ],
        photo: tlapa
      },
      {
        category: 'MIGAJERO DEL AÑO',
        name: 'BRUNO',
        comentarios: [
          'Bruno Lagunes ladrón de guevara.',
          '"Quiero que quede claro que extraño a mi ex"- Bruno',
          'para el mormon'
        ],
        photo: brunoganador
      },
      {
        category: 'CARRITO DEL AÑO',
        name: 'EDWIN',
        comentarios: [
          'La neta esta bien culebras estos, el voto por el agar en valorant.',
          'Por que es agarsplit. Mira el tab.',
          'el autismo esta roto.'
        ],
        photo: ewin
      },
      {
        category: 'PAYASO DEL AÑO',
        name: 'PEPE',
        comentarios: [
          'Es la persona más payasa que conozco.',
          'Payaso.',
          'Alto payaso y frio.'
        ],
        photo: pepeganador
      },
      {
        category: 'WHOLESOME DEL AÑO',
        name: 'LUIS ENRIQUE',
        comentarios: [
          'Ay el Kikin siempre wolchom como siempre sin hacerle daño a nadie a escepcion de José angel Argumedo Hernández pinche vato puto si se merece que el Kikin se lo agarre de wey'
        ],
        photo: kikeganadorwhole
      },
      {
        category: 'PEAK DEL AÑO',
        name: 'LUIS ENRIQUE',
        comentarios: [
          'Pinché kike nalgon.',
          'kike 2 cancer 0.',
          'le gano al cancer, osea, pocos se tanquean eso.'
        ],
        photo: kikegandorpike
      },
      {
        category: 'FRACASADO DEL AÑO',
        name: 'IBITO',
        comentarios: [''],
        photo: inene
      },
      {
        category: 'PODRIDO DEL AÑO',
        name: 'TIDIER',
        comentarios: [
          'Es la persona más payasa que conozco.',
          'Si, me lo cogí en mi baño y que me gustó me encanto me muero de ganas de volver a hacerlo y que.',
          'Gangbang en mi baño por qué estaba inconsciente.'
        ],
        photo: rororaganador
      },
      {
        category: 'ARDIDO DEL AÑO',
        name: 'IBITO',
        comentarios: [
          'Es un pendejo, ahí se lo dicen porfa.',
          'Por ardido.',
          'porque no acepta que es mala copa'
        ],
        photo: inene
      },
      {
        category: 'MOCHILA DEL AÑO',
        name: 'IBITO E ILSE',
        comentarios: [
          'me arden un poquillo los ojos x las flashes.',
          'esta polla la niña.',
          'puto manco de mierda.'
        ],
        photo: ieneneilse
      }
    ]
  }
];