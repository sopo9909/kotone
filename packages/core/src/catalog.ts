/* generated from packages/core/rules/*.json by scripts/write-rules.mjs — do not edit */
import type { RuleSource } from "./types.js";

export const ruleSources: RuleSource[] = [
  {
    "id": "KT001",
    "name": "e-daehae",
    "category": "translationese",
    "severity": "info",
    "description": "‘에 대해/대한/대하여’ 번역투",
    "reason": "영어 about/regarding를 직역한 투가 많습니다. 동사의 목적어로 바꾸거나 ‘~을/~의’로 잇는 편이 읽기 쉽습니다.",
    "suggestions": [
      "문제를 설명했다",
      "문제의 원인",
      "대하여 → (삭제 후 목적어)"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "에 대하여|에 대해(?:서)?|에 대한",
      "flags": "g",
      "skipAround": "자에 대하여|접근성에 대한"
    },
    "examples": {
      "hit": [
        "이 문제에 대해 설명하겠습니다.",
        "제도에 대하여 의견을 말했다.",
        "환경에 대해 논의했다.",
        "일자리에 대한 대책을 마련한다."
      ],
      "miss": [
        "그 대책은 이미 마련됐다.",
        "대화가 길어졌다.",
        "접근성에 대한 지침이다.",
        "위반한 자에 대하여는 과태료를 부과한다."
      ]
    }
  },
  {
    "id": "KT002",
    "name": "tonghae",
    "category": "translationese",
    "severity": "info",
    "description": "‘을/를 통해’ 번역투",
    "reason": "영어 through/via의 직역인 경우가 많습니다. 수단이 분명하면 ‘으로’, 과정이면 동사로 풀어 쓰세요.",
    "suggestions": [
      "인터넷으로 찾아봤다",
      "대화하다 보니 이해했다",
      "교육으로 익혔다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "[을를] 통하여|[을를] 통해(?:서)?",
      "flags": "g",
      "skipAround": "(?:제보|신고|보도)[을를] 통해"
    },
    "examples": {
      "hit": [
        "인터넷을 통해 정보를 모았다.",
        "교육을 통하여 의식을 높인다."
      ],
      "miss": [
        "말이 안 통해.",
        "터널을 통과했다.",
        "제보를 통해 사실을 알았다."
      ]
    }
  },
  {
    "id": "KT003",
    "name": "e-isseoseo",
    "category": "translationese",
    "severity": "warning",
    "description": "‘에 있어서’ 번역투",
    "reason": "in ~ing / in terms of를 옮긴 투입니다. ‘에서’, ‘할 때’, 또는 주어를 분명히 하는 편이 자연스럽습니다. ‘집에 있어’ 같은 존재 구문은 건드리지 않습니다.",
    "suggestions": [
      "교육에서 신뢰가 중요하다",
      "계획할 때 신중해야",
      "(구문 삭제)"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "에 있어서(?:는|도)?|함에 있어(?:서)?|는 데 있어(?:서)?",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "교육에 있어서 가장 중요한 것은 신뢰다.",
        "계획함에 있어 신중해야 한다."
      ],
      "miss": [
        "지금 학교에 있어.",
        "가방이 집에 있어."
      ]
    }
  },
  {
    "id": "KT004",
    "name": "ganeunghada",
    "category": "translationese",
    "severity": "error",
    "description": "‘하는 것이 가능하다’ 우회 가능 표현",
    "reason": "it is possible to의 직역입니다. 한국어는 ‘할 수 있다’가 짧고 분명합니다.",
    "suggestions": [
      "신청할 수 있다",
      "바꿀 수 있습니다",
      "향상시킬 수 있다"
    ],
    "fix": {
      "type": "ganeunghada"
    },
    "matcher": {
      "type": "regex",
      "pattern": "(?:는 것이|하는 것이|할 수 있는 것이|(?:다른|빠른|고른|부른|흐른|모른|자른|바른|오른|좋은) 것이) 가능(?:하였습니다|했습니다|합니다|하였다|했다|하지만|하면|하도록|하다|해요|하며|하고|해)",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "신청하는 것이 가능하다.",
        "변경하는 것이 가능합니다.",
        "향상시키는 것이 가능하다.",
        "개선하는 것이 가능했습니다.",
        "추출하는 것이 가능하며 저장할 수 있다.",
        "변경하는 것이 가능하고 되돌릴 수 있다.",
        "개선하는 것이 가능하지만 시간이 걸린다.",
        "신청하는 것이 가능하면 오늘 한다.",
        "저장하는 것이 가능하도록 권한을 연다.",
        "듣는 것이 가능하다.",
        "다르는 것이 가능하다.",
        "다른 것이 가능하다.",
        "좋은 것이 가능하다."
      ],
      "miss": [
        "가능한 빨리 오세요.",
        "가능성만으로 판단하지 말자.",
        "그런 것이 가능하다."
      ]
    }
  },
  {
    "id": "KT005",
    "name": "doeeojida",
    "category": "translationese",
    "severity": "error",
    "description": "‘되어지다’ 이중 피동",
    "reason": "‘되다’ 자체가 피동인데 ‘-어지다’를 겹치면 이중 피동입니다. ‘되다/된다/되었다’로 줄이세요.",
    "suggestions": [
      "된다",
      "되었다",
      "되고 있다"
    ],
    "fix": {
      "type": "doeeojida"
    },
    "matcher": {
      "type": "regex",
      "pattern": "되어(?:집니다|지는|지고|진다|지다|지면|지며|질|진|졌습니다|졌다|졌|져서|져|지)",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "기록이 되어진다.",
        "문제가 되어지고 있다.",
        "결정되어졌다.",
        "처리되어질 예정이다.",
        "파일로 저장되어집니다."
      ],
      "miss": [
        "문제가 되었다.",
        "기록이 된다.",
        "될 예정이다.",
        "저장됩니다."
      ]
    }
  },
  {
    "id": "KT006",
    "name": "geunyeo-geudeul",
    "category": "translationese",
    "severity": "info",
    "description": "‘그녀/그들’ 설명문 대명사",
    "reason": "설명·홍보문이 she/they를 옮기며 ‘그녀/그들’을 쓰면 번역투로 읽힙니다. 반복만으로 잡지 않고, 같은 문단에 ‘수 있다/에 대해/를 통해/한다’ 같은 설명 신호가 있을 때만 봅니다. 과거 서술 문단과 소설 1회는 건드리지 않습니다.",
    "suggestions": [
      "이름이나 직위로 받기",
      "주어 생략",
      "그 사람들"
    ],
    "matcher": {
      "type": "any",
      "matchers": [
        {
          "type": "regex",
          "pattern": "그녀(?:는|의|를|가|에게)|그들(?:은|의|을|이|에게)",
          "flags": "g",
          "requireAround": "사용자|고객|니즈|것입니|수 있|또한|통해|대해|다양한|핵심적|제공|서비스|경험",
          "skipAround": "계단|창밖|오르다 말고|신발을|고개를|돌아보"
        },
        {
          "type": "paragraph-density",
          "pattern": "그녀는|그는",
          "flags": "g",
          "min": 2,
          "requireAround": "수 있|에 대해|에 대한|[을를] 통해|것입니|[가-힣](?:이다|한다|됩니다|습니다)",
          "skipMostlyPast": true
        }
      ]
    },
    "examples": {
      "hit": [
        "그녀는 사용자의 니즈를 반영한다.",
        "그들은 고객의 피드백을 통해 개선한다.",
        "그녀는 고객의 니즈를 반영한다. 그는 서비스를 통해 개선할 수 있다."
      ],
      "miss": [
        "그녀는 계단을 오르다 말고 뒤를 보았다.",
        "그녀는 창밖을 보았다.",
        "그는 문을 열었다.",
        "그녀는 계단을 오르다 말고 뒤를 보았다. 그녀는 주머니 속 열쇠를 꺼냈다.",
        "그녀는 문을 열었다. 그는 뒤를 따랐다."
      ]
    }
  },
  {
    "id": "KT007",
    "name": "jeogin-overuse",
    "category": "redundancy",
    "severity": "info",
    "description": "‘~적인’ 남발",
    "reason": "‘-적’ 파생 형용사가 한 문단에 반복되면 논문체·번역투로 굳습니다. 한두 개만 남기고 나머지는 풀어 쓰세요.",
    "suggestions": [
      "핵심만",
      "효과 나는 방법",
      "꾸준히"
    ],
    "matcher": {
      "type": "density",
      "pattern": "[가-힣]{1,8}적인",
      "flags": "g",
      "min": 3
    },
    "examples": {
      "hit": [
        "핵심적인 부분에서 효과적인 방법으로 지속적인 개선을 이룬다.",
        "본질적인 문제와 부가적인 요소, 추가적인 부담이 겹쳤다."
      ],
      "miss": [
        "전체적인 인상은 좋았다.",
        "순간적인 실수였다."
      ]
    }
  },
  {
    "id": "KT008",
    "name": "filler-adjectives",
    "category": "ai-style",
    "severity": "warning",
    "description": "‘다양한/핵심적인/중요한 것은’ 충전 형용사",
    "reason": "구체적인 수식 없이 ‘다양한 측면’, ‘핵심적인’, ‘중요한 것은’만 두면 내용이 비어 보입니다. 무엇의 어떤 점인지 적으세요.",
    "suggestions": [
      "세 가지 점에서",
      "이 장의 핵심은",
      "포기하지 않는 일"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "핵심적인|필수적인|혁신적인|획기적인|다양한 (?:측면|분야|방법|요소|부분|관점)|중요한 것은",
      "flags": "g",
      "skipAround": "중요한 것은.{0,30}(?:이|가) 아니라"
    },
    "examples": {
      "hit": [
        "다양한 측면에서 핵심적인 역할을 한다.",
        "중요한 것은 포기하지 않는 일이다.",
        "혁신적인 솔루션이 필요하다."
      ],
      "miss": [
        "다양한 색깔의 꽃이 피었다.",
        "중요한 열쇠를 잃어버렸다.",
        "혁신은 하루아침에 오지 않는다.",
        "중요한 것은 속도가 아니라 방향이다."
      ]
    }
  },
  {
    "id": "KT009",
    "name": "gyeollon-opener",
    "category": "ai-style",
    "severity": "warning",
    "description": "‘결론적으로/요약하자면’ 상투적 문두",
    "reason": "글 앞이나 단락 머리를 ‘결론적으로’, ‘요약하자면’으로 열면 상투적으로 들립니다. 결론 문장 자체를 쓰거나 빼 보세요.",
    "suggestions": [
      "(삭제)",
      "그래서",
      "결국"
    ],
    "matcher": {
      "type": "sentence-start",
      "pattern": "결론적으로|요약하자면|요약하면|정리하자면|한마디로 말하자면|마무리하자면"
    },
    "examples": {
      "hit": [
        "결론적으로 실험은 성공했다.",
        "요약하자면 예산이 부족하다."
      ],
      "miss": [
        "결론을 먼저 말하겠다.",
        "요약본을 첨부한다."
      ]
    }
  },
  {
    "id": "KT010",
    "name": "ppunman-anilra",
    "category": "translationese",
    "severity": "info",
    "description": "‘A뿐만 아니라 B도’ 번역투",
    "reason": "not only A but also B의 골격이 자주 드러납니다. 한국어는 ‘A도 B도’, ‘A와 B 모두’가 더 흔합니다. 강조가 필요할 때만 남기세요.",
    "suggestions": [
      "가격도 품질도 중요하다",
      "가격과 품질 모두"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "뿐만 아니라",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "가격뿐만 아니라 품질도 중요하다.",
        "기능뿐만 아니라 디자인도 바꿨다."
      ],
      "miss": [
        "나만의 방식으로 일한다.",
        "뿐인 줄 알았다."
      ]
    }
  },
  {
    "id": "KT011",
    "name": "su-itda-repeat",
    "category": "ai-style",
    "severity": "warning",
    "description": "‘할 수 있다/습니다’ 반복",
    "reason": "가능 표현이 한 글에 반복되면 문장이 물커집니다. 실제로 가능한 동작은 현재·명령·단정으로 바꾸세요.",
    "suggestions": [
      "저장한다",
      "적용하면 된다",
      "세 문장 중 하나만 남기기"
    ],
    "matcher": {
      "type": "density",
      "pattern": "수 있(?:습니다|다)",
      "flags": "g",
      "min": 3
    },
    "examples": {
      "hit": [
        "저장할 수 있다. 공유할 수 있다. 삭제할 수 있다.",
        "확인할 수 있습니다. 수정할 수 있습니다. 제출할 수 있습니다."
      ],
      "miss": [
        "저장할 수 있다.",
        "내일 갈 수 있습니다."
      ]
    }
  },
  {
    "id": "KT012",
    "name": "emdash-colon",
    "category": "ai-style",
    "severity": "info",
    "description": "엠대시(—)와 콜론(:) 남발",
    "reason": "한국어 산문에서 엠대시는 거의 쓰지 않으며, 콜론도 영어식 소개 투로 겹치면 어색합니다. 쉼표·마침표·줄바꿈으로 나누세요.",
    "suggestions": [
      "쉼표로 나누기",
      "문장을 둘로 쪼개기",
      "괄호"
    ],
    "matcher": {
      "type": "punctuation",
      "items": [
        {
          "char": "—",
          "min": 1
        },
        {
          "char": "–",
          "min": 1
        },
        {
          "char": ":",
          "min": 3
        }
      ]
    },
    "examples": {
      "hit": [
        "요약하면 — 결과는 이렇다.",
        "포인트: 하나: 둘: 셋."
      ],
      "miss": [
        "12:30에 만나자.",
        "제목: 서론"
      ]
    }
  },
  {
    "id": "KT013",
    "name": "triple-list",
    "category": "ai-style",
    "severity": "info",
    "description": "형용사·부사 세 개 나열",
    "reason": "‘혁신적인, 효과적인, 그리고 획기적인’이나 ‘더 빠르게, 더 스마트하게, 그리고 더 아름답게’처럼 비슷한 수식어를 셋씩 나열하는 버릇은 기계가 쓴 글에서 흔합니다. 가장 센 하나만 남기세요.",
    "suggestions": [
      "가장 중요한 하나만",
      "구체적 명사로 바꾸기"
    ],
    "matcher": {
      "type": "triple-list"
    },
    "examples": {
      "hit": [
        "혁신적인, 효과적인, 그리고 획기적인 접근이 필요하다.",
        "안정적인, 지속적인, 포괄적인 대책을 마련했다.",
        "청결한, 세련된, 그리고 아늑한 공간을 만든다.",
        "더 빠르게, 더 스마트하게, 그리고 더 아름답게 만든다."
      ],
      "miss": [
        "서울, 부산, 대구를 여행했다.",
        "사과, 배, 귤을 샀다.",
        "청결한 방을 좋아한다."
      ]
    }
  },
  {
    "id": "KT014",
    "name": "e-uihae",
    "category": "translationese",
    "severity": "warning",
    "description": "‘에 의해’ 피동 번역투",
    "reason": "영어 by의 직역입니다. 행위자를 주어로 올리거나 ‘때문에/으로’로 바꾸면 능동이 됩니다. ‘에 의하면’(according to)은 제외합니다.",
    "suggestions": [
      "위원회가 결정했다",
      "법으로 처벌된다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "(?:에 의하여|에 의해(?!면)).{0,16}(?:되었|되어|됩니다|된다|어지는|어진|워지는|워진|져지는|져진|셔진|지는|진다|되는|된)",
      "flags": "g",
      "skipAround": "법령에 의하|주무관에 의해"
    },
    "examples": {
      "hit": [
        "법에 의해 처벌된다.",
        "위원회에 의하여 결정되었다.",
        "시스템에 의해 처리되었다.",
        "위원회에 의해 마련된 계획이다.",
        "일정은 태풍에 의해 미뤄지는 중이다.",
        "창이 바람에 의해 깨어진 뒤였다.",
        "옷이 비에 의해 적셔진 채였다.",
        "요청이 시스템에 의해 처리되는 방식이다."
      ],
      "miss": [
        "뉴스에 의하면 내일 비가 온다.",
        "덕분에 살았다.",
        "법령에 의하여 제출한다.",
        "주무관에 의해 허가되었다."
      ]
    }
  },
  {
    "id": "KT015",
    "name": "ui-gyeongu",
    "category": "translationese",
    "severity": "info",
    "description": "‘의 경우’ 번역투",
    "reason": "in the case of의 직역입니다. ‘라면’, 주어를 바로 쓰세요. 직원·학생처럼 대상을 나누는 분류 안내는 건드리지 않습니다.",
    "suggestions": [
      "오류면 로그를 남긴다",
      "실패하면 재시도한다",
      "이럴 때는"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "의 경우(?:에는|에)?",
      "flags": "g",
      "skipAround": "(?:직원|학생|회원|환자|이용자)의 경우",
      "skipAroundFormal": "시설의 경우"
    },
    "examples": {
      "hit": [
        "오류의 경우에는 로그를 남긴다.",
        "실패의 경우 재시도한다.",
        "해당 시설의 경우 출입을 제한한다."
      ],
      "miss": [
        "경우의 수가 많다.",
        "그런 경우는 드물다.",
        "직원의 경우 할인이 된다."
      ]
    }
  },
  {
    "id": "KT016",
    "name": "ro-inhae",
    "category": "translationese",
    "severity": "info",
    "description": "‘로 인해/인하여’ 번역투",
    "reason": "due to/owing to의 직역 투가 많습니다. ‘때문에’, ‘바람에’, 원인 주어가 더 한국어답습니다.",
    "suggestions": [
      "폭우 때문에",
      "실수로 데이터가 지워졌다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "(?:으)?로 인하여|(?:으)?로 인해",
      "flags": "g",
      "skipAround": "(?:사고|지각|질병)(?:으)?로 인해",
      "skipAroundFormal": "(?:폭우|호우)(?:으)?로 인해"
    },
    "examples": {
      "hit": [
        "폭우로 인해 경기가 취소됐다.",
        "실수로 인하여 데이터가 지워졌다."
      ],
      "miss": [
        "인과 관계를 따지자.",
        "인혜 씨가 왔다.",
        "사고로 인해 병원에 갔다."
      ]
    }
  },
  {
    "id": "KT017",
    "name": "giban",
    "category": "translationese",
    "severity": "info",
    "description": "‘을 기반으로/에 기반하여’",
    "reason": "based on의 직역입니다. ‘보고’, ‘바탕으로’, 또는 동사 ‘근거하다’로 풀어 보세요.",
    "suggestions": [
      "데이터를 보고 정했다",
      "연구에 근거해",
      "자료를 바탕으로"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "(?:을|를) 기반으로|에 기반하여|에 기반한",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "데이터를 기반으로 결정을 내렸다.",
        "연구에 기반하여 정책을 바꿨다."
      ],
      "miss": [
        "기반 시설을 확충한다.",
        "기지개를 켰다."
      ]
    }
  },
  {
    "id": "KT018",
    "name": "gwanryeon",
    "category": "translationese",
    "severity": "info",
    "description": "‘와 관련하여/에 관하여’",
    "reason": "regarding / in relation to의 직역입니다. ‘예산 회의를 연다’, ‘이 문제에 의견을 말하겠다’처럼 조사를 줄이세요.",
    "suggestions": [
      "예산 회의를 연다",
      "이 문제에는",
      "관련 부서에"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "(?:와|과) 관련하여|(?:와|과) 관련해|에 관하여|에 관해(?![가-힣])",
      "flags": "g",
      "skipAround": "(?:법령|규정)과 관련",
      "skipAroundFormal": "건과 관련"
    },
    "examples": {
      "hit": [
        "예산과 관련하여 회의를 연다.",
        "이 문제에 관하여 의견을 말하겠다.",
        "이 건과 관련하여 회신합니다."
      ],
      "miss": [
        "관련 부서에 문의했다.",
        "관계가 좋아졌다.",
        "관련 법령을 확인한다.",
        "법령과 관련하여 문의한다."
      ]
    }
  },
  {
    "id": "KT019",
    "name": "suhaeng",
    "category": "translationese",
    "severity": "warning",
    "description": "‘분석을 수행하다’류 가벼운 동사",
    "reason": "perform an analysis처럼 명사+수행하다 골격입니다. ‘분석하다’, ‘검토하다’로 동사화하세요. ‘임무를 수행하다’ 같은 관용은 제외합니다.",
    "suggestions": [
      "분석했다",
      "기능을 한다",
      "검토했다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "(?:작업|기능|역할|분석|처리|검토|연구|평가)[을를] 수행",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "분석을 수행하였다.",
        "기능을 수행한다."
      ],
      "miss": [
        "임무를 수행했다.",
        "공연을 했다."
      ]
    }
  },
  {
    "id": "KT020",
    "name": "jegong",
    "category": "ai-style",
    "severity": "info",
    "description": "‘서비스를 제공하다’ 상투 동사",
    "reason": "provide a service의 직역·홍보 문장에서 흔합니다. ‘연다’, ‘보내다’, ‘돕다’처럼 실제 행위로 바꾸세요. ‘경험/가치/정보를 제공’은 일상·뉴스에서 흔해 건드리지 않습니다.",
    "suggestions": [
      "안내한다",
      "기능을 갖추었다",
      "함께 일한다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "(?:서비스|콘텐츠|기능|솔루션|인사이트)[을를] 제공|시너지(?:를)? 창출",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "서비스를 제공합니다.",
        "콘텐츠를 제공하였다.",
        "기능을 제공합니다.",
        "솔루션을 제공합니다.",
        "인사이트를 제공합니다.",
        "시너지 창출을 목표로 한다."
      ],
      "miss": [
        "자료를 건넸다.",
        "밥을 차렸다.",
        "아이에게 좋은 경험을 제공하고 싶다.",
        "가치를 제공하는 기업이다."
      ]
    }
  },
  {
    "id": "KT021",
    "name": "rago-halsu",
    "category": "redundancy",
    "severity": "warning",
    "description": "‘라고 할 수 있다’ 군더더기",
    "reason": "단정을 피하는 우회 종결입니다. 자신이 있으면 ‘이다/다’로 끝내는 편이 힘이 있습니다.",
    "suggestions": [
      "성공이다",
      "가능하다",
      "그렇다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "(?:라고|다고|라) 할 수 있",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "성공이라고 할 수 있다.",
        "가능하다고 할 수 있습니다."
      ],
      "miss": [
        "그렇게 말할 수 있다.",
        "할 수 있다."
      ]
    }
  },
  {
    "id": "KT022",
    "name": "ganju",
    "category": "translationese",
    "severity": "warning",
    "description": "‘것으로 간주되다’",
    "reason": "be regarded as / be considered의 직역입니다. ‘보다’, ‘여기다’, ‘완료로 친다’가 짧습니다.",
    "suggestions": [
      "완료로 본다",
      "사실로 여긴다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "것으로 간주|것으로 여겨(?:지)?|간주되어야|(?:으)?로 간주된다",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "완료된 것으로 간주한다.",
        "사실인 것으로 여겨진다.",
        "완료로 간주되어야 한다.",
        "사실로 간주된다."
      ],
      "miss": [
        "그것으로 충분하다.",
        "것으로 보인다 해도 증거는 없다."
      ]
    }
  },
  {
    "id": "KT023",
    "name": "haedang",
    "category": "translationese",
    "severity": "info",
    "description": "지시어 ‘해당 ~’",
    "reason": "the said / the relevant를 옮긴 행정·번역 투입니다. 홍보·매뉴얼의 ‘해당 기능/문제/내용’을 보고, 자소서의 ‘해당 경험’이나 뉴스의 ‘해당 구간/시간/지역’은 건드리지 않습니다.",
    "suggestions": [
      "그 기능",
      "이 문제",
      "(해당 삭제)"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "해당 (?:기능|문제|프로젝트|서비스|솔루션|콘텐츠|파일|작업|데이터|이슈|항목|내용)",
      "flags": "g",
      "skipAroundFormal": "해당 내용에 변동"
    },
    "examples": {
      "hit": [
        "해당 기능을 사용한다.",
        "해당 문제에 답하라.",
        "해당 프로젝트를 점검한다.",
        "해당 내용에 답한다."
      ],
      "miss": [
        "해당사항 없음",
        "해당하는 답을 고르시오.",
        "해당 구간은 통제된다.",
        "해당 시간에 만났다.",
        "해당 지역에 비가 왔다.",
        "해당 경험을 통해 배웠다."
      ]
    }
  },
  {
    "id": "KT024",
    "name": "chogjeom",
    "category": "translationese",
    "severity": "info",
    "description": "‘에 초점을 맞추다’",
    "reason": "focus on의 직역입니다. ‘를 살피다’, ‘를 중심에 두다’, 주어를 그 대상으로 올리세요.",
    "suggestions": [
      "사용자를 살폈다",
      "품질을 중심에 둔다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "에 초점을 맞|에 중점을 둔?",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "사용자에 초점을 맞추었다.",
        "품질에 중점을 둔다."
      ],
      "miss": [
        "초점이 흐리다.",
        "중점 학교로 지정됐다."
      ]
    }
  },
  {
    "id": "KT025",
    "name": "pilyoseong",
    "category": "translationese",
    "severity": "warning",
    "description": "‘필요성이 있다’",
    "reason": "there is a need to의 직역입니다. ‘해야 한다’, ‘필요하다’가 짧습니다.",
    "suggestions": [
      "개선해야 한다",
      "바꿀 필요가 있다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "필요성이 있|에 대한 필요성|[가-힣]{1,20}의 필요성",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "개선의 필요성이 있다.",
        "변경할 필요성이 있습니다."
      ],
      "miss": [
        "필요하면 연락해.",
        "필요한 물건만 가져가."
      ]
    }
  },
  {
    "id": "KT026",
    "name": "uimi",
    "category": "translationese",
    "severity": "info",
    "description": "‘을 의미한다’",
    "reason": "this means that의 직역입니다. ‘이다’, ‘뜻이다’, 원인·결과를 직접 쓰세요.",
    "suggestions": [
      "실패다",
      "늘었다는 뜻이다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "[을를] 의미(?:한다|합니다|함)",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "이것은 실패를 의미한다.",
        "증가를 의미합니다."
      ],
      "miss": [
        "의미 있는 대화였다.",
        "의미를 모르겠다."
      ]
    }
  },
  {
    "id": "KT027",
    "name": "hwaryong",
    "category": "ai-style",
    "severity": "info",
    "description": "‘을 활용하다’",
    "reason": "utilize의 번역투로, ‘쓰다/이용하다’보다 거창하게 들립니다. 실제 행위(분석하다, 넣다, 쓰다)를 적으세요.",
    "suggestions": [
      "데이터를 보고 예측한다",
      "공간을 쓴다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "[을를] 활용(?:하여|해|한다|합니다)",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "데이터를 활용하여 예측한다.",
        "공간을 활용합니다."
      ],
      "miss": [
        "활용법은 간단하다.",
        "자료를 썼다."
      ]
    }
  },
  {
    "id": "KT028",
    "name": "i-geureseoneun",
    "category": "ai-style",
    "severity": "warning",
    "description": "‘이 글에서는/살펴보겠습니다’ 안내 문두",
    "reason": "블로그·보고서 생성 글이 본문을 메타 설명으로 시작하거나 ‘살펴보겠습니다’로 단락을 닫는 버릇입니다. 독자는 이미 글을 읽고 있으니 본론부터 쓰세요. 초록의 ‘본 연구는’은 건드리지 않습니다.",
    "suggestions": [
      "(삭제하고 본론)",
      "설치 방법은 이렇다",
      "이제 결과를 본다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "이 글에서는|이번 글에서는|이 포스트에서는|본 문서는|본 글은|본 논문에서는|본 보고서에서는|본고에서는|살펴보겠습니다|살펴보고자 합니다|알아보겠습니다",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "이 글에서는 세 가지를 다룬다.",
        "본 문서는 설치 방법을 설명한다.",
        "본 보고서에서는 결과를 정리한다.",
        "본고에서는 방법을 설명한다.",
        "다음으로 살펴보겠습니다.",
        "그 원인을 살펴보고자 합니다.",
        "사용법을 알아보겠습니다."
      ],
      "miss": [
        "이 글이 길다.",
        "본문은 다음 쪽에 있다.",
        "본 연구는 예비 조사다.",
        "살펴본 결과는 이렇다.",
        "알아보니 닫혀 있었다."
      ]
    }
  },
  {
    "id": "KT029",
    "name": "daseumgwa-gateun",
    "category": "ai-style",
    "severity": "info",
    "description": "‘다음과 같은’ 지시 상투어",
    "reason": "영어 the following과 같은 예고 구입니다. 목록이 바로 이어지면 ‘이유는 이렇다’, 아니면 구문을 빼세요.",
    "suggestions": [
      "이유는 이렇다",
      "절차는 이렇다",
      "(삭제)"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "다음과 같은|아래와 같은",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "다음과 같은 이유가 있다.",
        "아래와 같은 절차를 따른다."
      ],
      "miss": [
        "다음 주 월요일에 보자.",
        "아래층으로 내려갔다."
      ]
    }
  },
  {
    "id": "KT030",
    "name": "maceun-context",
    "category": "ai-style",
    "severity": "warning",
    "description": "‘이러한 맥락에서’ 접속 상투어",
    "reason": "in this context를 옮긴 접속 구입니다. 앞 문장과 내용으로 이어지거나 ‘그래서/여기서’면 충분합니다.",
    "suggestions": [
      "그래서",
      "여기서",
      "이 점에서"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "이러한 맥락에서|이런 맥락에서|이러한 점에서|이러한 측면에서|이러한 관점에서",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "이러한 맥락에서 정책을 재검토해야 한다.",
        "이러한 측면에서 보면 타당하다."
      ],
      "miss": [
        "이런 말은 하지 마라.",
        "맥락을 알려 줘."
      ]
    }
  },
  {
    "id": "KT031",
    "name": "ttohan-opener",
    "category": "ai-style",
    "severity": "info",
    "description": "문장 머리 ‘또한/더불어/아울러’",
    "reason": "문장을 ‘또한’, ‘더불어’로 잇는 버릇은 보고서체·생성 문장에서 잦습니다. ‘그리고’, 주어 연결, 또는 문장 병합이 더 말과 가깝습니다.",
    "suggestions": [
      "그리고",
      "예산도 부족하다",
      "(문장 합치기)"
    ],
    "matcher": {
      "type": "sentence-start",
      "pattern": "또한|더불어|아울러|이와 함께|덧붙여"
    },
    "examples": {
      "hit": [
        "또한 예산이 부족하다.",
        "더불어 일정도 미뤄졌다."
      ],
      "miss": [
        "그리고 예산이 부족하다.",
        "그 또한 사람이다."
      ]
    }
  },
  {
    "id": "KT032",
    "name": "seumnida-streak",
    "category": "ai-style",
    "severity": "info",
    "description": "‘~습니다/합니다’ 연속 종결",
    "reason": "세 문장 이상이 모두 ‘~습니다/합니다’로 끝나면 안내문·생성문 리듬이 납니다. 평서(다), 명사 종결, 짧은 문장을 섞으세요.",
    "suggestions": [
      "확인했다. 저장한 뒤 끝냈다.",
      "종결을 섞기"
    ],
    "matcher": {
      "type": "consecutive-ending",
      "ending": "(?:습|합)니다",
      "min": 3
    },
    "examples": {
      "hit": [
        "확인합니다. 저장합니다. 종료합니다.",
        "파일이 없습니다. 권한이 없습니다. 재시도합니다."
      ],
      "miss": [
        "확인합니다. 그다음 밥을 먹었다.",
        "저장한다. 끝."
      ]
    }
  },
  {
    "id": "KT033",
    "name": "neun-geoseun-jungyo",
    "category": "ai-style",
    "severity": "warning",
    "description": "‘~하는 것은 중요합니다’",
    "reason": "it is important to의 직역 골격입니다. ‘~해야 한다’, ‘~가 중요하다’처럼 짧게 쓰세요.",
    "suggestions": [
      "신뢰를 쌓아야 한다",
      "기한이 중요하다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "는 것은 중요(?:합니다|하다|한 일|합니다만)",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "기한을 지키는 것은 중요합니다.",
        "신뢰를 쌓는 것은 중요하다."
      ],
      "miss": [
        "중요한 약속이다.",
        "중요하게 생각한다.",
        "기한이 중요하다."
      ]
    }
  },
  {
    "id": "KT034",
    "name": "geosida-overuse",
    "category": "ai-style",
    "severity": "info",
    "description": "‘것이다/것입니다’ 남발",
    "reason": "한 글에 ‘것이다’가 반복되면 번역투·설명체 리듬이 납니다. 한두 번만 남기거나 ‘이다/다’로 바꾸세요.",
    "suggestions": [
      "이다",
      "중요하다",
      "한 번만 쓰기"
    ],
    "matcher": {
      "type": "density",
      "pattern": "것입니다|것이다",
      "flags": "g",
      "min": 2,
      "collapse": true
    },
    "examples": {
      "hit": [
        "핵심인 것이다. 중요한 것이다.",
        "사실인 것입니다. 결과인 것입니다.",
        "인생이란 그런 것이다. 사랑도 그런 것이다."
      ],
      "miss": [
        "그런 것이다.",
        "여행이란 그런 것이다."
      ]
    }
  },
  {
    "id": "KT035",
    "name": "dayanghan-density",
    "category": "ai-style",
    "severity": "info",
    "description": "‘다양한’+명사 반복",
    "reason": "‘다양한’이 명사 앞에서 반복되면 내용 없이 범위만 넓혀 보입니다. 실제로 몇 가지인지 적거나 한 번만 쓰세요.",
    "suggestions": [
      "세 가지 방법",
      "여러 색깔",
      "한 번만 쓰기"
    ],
    "matcher": {
      "type": "density",
      "pattern": "다양한 [가-힣]{1,10}",
      "flags": "g",
      "min": 2
    },
    "examples": {
      "hit": [
        "다양한 옵션과 다양한 기능을 갖추었다.",
        "다양한 상황, 다양한 사용자, 다양한 기기를 지원한다."
      ],
      "miss": [
        "다양한 색깔의 꽃이 피었다.",
        "여러 방법이 있다."
      ]
    }
  },
  {
    "id": "KT036",
    "name": "jujeohaji",
    "category": "ai-style",
    "severity": "warning",
    "description": "‘주저하지 마시고’ 상투 권유",
    "reason": "생성 글·홍보문이 행동을 미룰 여지를 지우는 상투 구입니다. 필요한 행동만 짧게 적으세요.",
    "suggestions": [
      "연락해 주세요",
      "문의는 아래로",
      "(구문 삭제)"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "주저하지 마(?:시고|세요|십시오)",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "주저하지 마시고 연락 주시기 바랍니다.",
        "주저하지 마세요. 지금 신청하면 됩니다."
      ],
      "miss": [
        "잠시 주저했다.",
        "망설이다가 전화를 걸었다."
      ]
    }
  },
  {
    "id": "KT037",
    "name": "geugeot-igeot",
    "category": "ai-style",
    "severity": "info",
    "description": "한 문단 ‘그것은/이것은’ 반복",
    "reason": "it/this를 옮기며 ‘그것은/이것은’이 한 문단에 반복되면 설명체·번역투로 읽힙니다. 지시어를 빼거나 명사로 받으세요.",
    "suggestions": [
      "그 문제는",
      "이 결과는",
      "(지시어 삭제)"
    ],
    "matcher": {
      "type": "paragraph-density",
      "pattern": "그것은|이것은",
      "flags": "g",
      "min": 2
    },
    "examples": {
      "hit": [
        "그것은 중요하다. 이것은 핵심이다.",
        "그것은 첫 번째 이유다. 그것은 두 번째 이유다."
      ],
      "miss": [
        "그것은 사실이다.",
        "그것은 크다.\n\n이것은 작다."
      ]
    }
  },
  {
    "id": "KT038",
    "name": "sanggihan",
    "category": "ai-style",
    "severity": "warning",
    "description": "‘상기한 바와 같이/사료됩니다’",
    "reason": "공문·생성문이 앞 내용을 되짚거나 단정을 우회할 때 쓰는 상투 구입니다. 필요한 내용만 다시 적거나 ‘보인다/생각한다’로 줄이세요. 공문의 ‘아래와 같이’는 잡지 않습니다.",
    "suggestions": [
      "앞에서 적은 대로",
      "보인다",
      "생각한다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "상기한 바와 같이|사료됩니다|사료된다",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "상기한 바와 같이 절차를 따른다.",
        "타당한 것으로 사료됩니다.",
        "충분한 것으로 사료된다."
      ],
      "miss": [
        "아래와 같이 제출한다.",
        "패러다임을 바꿨다.",
        "첫째로 준비한다.",
        "전반적으로 무난하다.",
        "생각한 대로다."
      ]
    }
  },
  {
    "id": "KT039",
    "name": "robutoeui",
    "category": "translationese",
    "severity": "info",
    "description": "‘~로부터의’ 번역투",
    "reason": "from의 소유격 직역입니다. ‘고객의 요청’, ‘직원 제보’처럼 조사만 남기세요. 거리·방향·위치처럼 출발점을 나타내는 쓰임은 제외합니다.",
    "suggestions": [
      "고객의 요청"
    ],
    "fix": {
      "type": "replace",
      "pattern": "(?:으)?로부터의",
      "with": "의"
    },
    "matcher": {
      "type": "regex",
      "pattern": "(?:으)?로부터의",
      "flags": "g",
      "skipAround": "(?:으)?로부터의\\s*(?:거리|방향|위치|시각|시간|쪽|방면|근방|인근)"
    },
    "examples": {
      "hit": [
        "고객으로부터의 요청을 반영했다.",
        "직원으로부터의 제보가 있었다.",
        "외부로부터의 압력에 흔들렸다."
      ],
      "miss": [
        "서울로부터 출발한다.",
        "서울로부터의 거리",
        "부산으로부터의 방향이다.",
        "그에게서 편지를 받았다.",
        "친구에게 소식을 전했다.",
        "고객의 요청을 반영했다.",
        "비로부터 작물을 지킨다.",
        "발신자로부터 온 메일이다.",
        "창문을 닫고 책을 읽었다."
      ]
    }
  },
  {
    "id": "KT040",
    "name": "gajida",
    "category": "translationese",
    "severity": "info",
    "description": "‘의미를 가지다’류 가지다 남용",
    "reason": "have meaning/value의 직역입니다. ‘뜻이다’, ‘중요하다’, ‘영향을 준다’처럼 서술어를 구체화하세요. 물건을 가지는 문장은 잡지 않습니다.",
    "suggestions": [
      "뜻이다",
      "가치가 있다",
      "영향을 준다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "(?:의미|가치|중요성|영향력|시사점)[을를] (?:가[지진졌져짐질]|갖)",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "이 결과는 큰 의미를 가진다.",
        "그 결정은 가치를 갖고 있다.",
        "정책은 시사점을 갖는다."
      ],
      "miss": [
        "가방을 가졌다.",
        "손을 잡고 걸었다.",
        "의미를 모르겠다.",
        "가치 있는 경험이었다.",
        "영향이 컸다.",
        "시사점을 적었다.",
        "중요성을 강조했다.",
        "고양이가 무릎에 올라와 앉아 있었다."
      ]
    }
  },
  {
    "id": "KT041",
    "name": "irueojida",
    "category": "translationese",
    "severity": "info",
    "description": "‘개선이 이루어지다’류",
    "reason": "improvement takes place의 직역입니다. ‘개선됐다’, ‘바뀌었다’처럼 주체를 드러내세요. 결혼·합의·꿈이 이루어지는 관용은 제외합니다.",
    "suggestions": [
      "개선됐다",
      "바뀌고 있다",
      "성과가 났다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "(?:개선|변화|발전|성과|진행)(?:이|가) 이루어",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "개선이 이루어졌다.",
        "변화가 이루어지고 있다.",
        "성과가 이루어졌다."
      ],
      "miss": [
        "결혼이 이루어졌다.",
        "합의가 이루어졌다.",
        "꿈이 이루어졌다.",
        "거래가 이루어졌다.",
        "약속을 지켰다.",
        "개선했다.",
        "저녁에는 김치랑 밥을 차렸다."
      ]
    }
  },
  {
    "id": "KT042",
    "name": "boyeojuda",
    "category": "translationese",
    "severity": "info",
    "description": "‘보여주고 있다’ 서술 피동",
    "reason": "the data shows that의 직역입니다. ‘드러난다’, ‘차이가 있다’처럼 사실을 바로 쓰세요. 사진·화면을 실제로 보여주는 문장은 제외합니다.",
    "suggestions": [
      "성장이 드러난다",
      "차이가 있다",
      "격차를 설명한다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "보여(?:주고 있(?:다|습니다)|준다|줍니다)",
      "flags": "g",
      "skipAround": "사진|화면|영상|그림|얼굴|손|슬라이드"
    },
    "examples": {
      "hit": [
        "결과는 성장을 보여주고 있다.",
        "데이터는 차이를 보여준다.",
        "분석은 격차를 보여줍니다."
      ],
      "miss": [
        "사진을 보여줬다.",
        "화면에 그림을 보여준다.",
        "얼굴을 보여 주세요.",
        "손바닥을 보여줬다.",
        "결과를 발표했다.",
        "차이를 설명했다.",
        "자전거가 지나가는 걸 봤다."
      ]
    }
  },
  {
    "id": "KT043",
    "name": "e-geolchyeo",
    "category": "translationese",
    "severity": "info",
    "description": "‘분야에 걸쳐’ 번역투",
    "reason": "across fields의 직역입니다. ‘여러 분야에서’, ‘전 영역에’처럼 조사를 줄이세요. 기간(수년에 걸쳐)과 장소(전국에 걸쳐)는 자연스러워 제외합니다.",
    "suggestions": [
      "여러 분야에서 연구했다",
      "전 영역에 적용된다",
      "넓은 범위를 조사했다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "(?:분야|영역|범위)에 걸쳐",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "여러 분야에 걸쳐 연구했다.",
        "전 영역에 걸쳐 적용된다.",
        "넓은 범위에 걸쳐 조사했다."
      ],
      "miss": [
        "수년에 걸쳐 고쳤다.",
        "전국에 걸쳐 비가 온다.",
        "다리에 걸쳐 앉았다.",
        "한 분야에서 일한다.",
        "범위를 좁혔다.",
        "여러 해를 거쳤다.",
        "주말에 한강에 갔다."
      ]
    }
  },
  {
    "id": "KT044",
    "name": "wichihago",
    "category": "translationese",
    "severity": "info",
    "description": "‘위치하고 있다’ 번역투",
    "reason": "is located의 직역입니다. ‘서울에 있다’로 줄이면 됩니다. 위치를 확인하는 문장은 잡지 않습니다.",
    "suggestions": [
      "서울에 있다"
    ],
    "fix": {
      "type": "replace",
      "pattern": "위치하고 있",
      "with": "있"
    },
    "matcher": {
      "type": "regex",
      "pattern": "위치하고 있",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "본사는 서울에 위치하고 있다.",
        "사무실은 강남에 위치하고 있습니다.",
        "공장은 해안에 위치하고 있는 건물이다."
      ],
      "miss": [
        "위치를 확인하고 있다.",
        "서울에 있다.",
        "강남에 있는 사무실이다.",
        "지도에서 위치를 찾는다.",
        "자리하고 있다.",
        "어디에 있는지 모른다.",
        "편의점에서 커피를 사고 벤치에 앉았다."
      ]
    }
  },
  {
    "id": "KT045",
    "name": "e-gwanhan",
    "category": "translationese",
    "severity": "info",
    "description": "‘에 관한’ 번역투",
    "reason": "regarding / on the subject of의 직역입니다. ‘교육 보고서’, ‘환경 논의’처럼 관형어만 남기세요. 법령 제목과 ‘관한 한’은 제외합니다.",
    "suggestions": [
      "교육 보고서를 냈다",
      "환경 논의가 이어졌다",
      "역사책을 읽었다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "에 관한 [가-힣]",
      "flags": "g",
      "skipIf": "관한 한",
      "skipAround": "법령|법률|조례|규정|헌법"
    },
    "examples": {
      "hit": [
        "교육에 관한 보고서를 냈다.",
        "환경에 관한 논의가 이어졌다.",
        "역사에 관한 책을 읽었다."
      ],
      "miss": [
        "법령에 관한 특례다.",
        "그에 관한 한 나는 모른다.",
        "관련 부서에 문의했다.",
        "교육 보고서를 냈다.",
        "환경 논의가 이어졌다.",
        "이 문제에 관하여 의견을 말하겠다.",
        "내일 장을 봐야겠다고만 적어 두었다."
      ]
    }
  },
  {
    "id": "KT046",
    "name": "ttareoseo",
    "category": "ai-style",
    "severity": "info",
    "description": "문두 ‘따라서 우리는/그러므로 이는’",
    "reason": "생성문이 단락을 ‘따라서 우리는’, ‘그러므로 이는’으로 여는 버릇입니다. 결론을 바로 쓰거나 ‘그래서’로 줄이세요. 계산의 ‘따라서 3이다’ 같은 짧은 추론은 잡지 않습니다.",
    "suggestions": [
      "그래서 방향을 바꿨다",
      "이는 예산 문제다",
      "결과는 예상과 같다"
    ],
    "matcher": {
      "type": "sentence-start",
      "pattern": "따라서 (?:우리는|이는|이러한)|그러므로 (?:우리는|이는|이러한)"
    },
    "examples": {
      "hit": [
        "따라서 우리는 방향을 바꿔야 한다.",
        "그러므로 이는 예산 문제다.",
        "따라서 이러한 결과는 예상과 같다."
      ],
      "miss": [
        "따라서 3이다.",
        "비가 오므로 우산을 챙겼다.",
        "그리고 우리는 출발했다.",
        "그래서 방향을 바꿨다.",
        "이는 예산 문제다.",
        "결과는 예상과 같다.",
        "내일 몇 시에 만날까."
      ]
    }
  },
  {
    "id": "KT047",
    "name": "mueotbodado",
    "category": "ai-style",
    "severity": "info",
    "description": "‘무엇보다도’ 상투 접속 반복",
    "reason": "한 글에서 ‘무엇보다도’를 반복하면 강조만 있고 내용이 비어 보입니다. 한 번은 자연스러우니 잡지 않습니다. ‘무엇보다도 먼저’는 순서 표현이라 제외합니다.",
    "suggestions": [
      "안전이 우선이다",
      "시간이 부족하다",
      "신뢰가 필요하다"
    ],
    "matcher": {
      "type": "density",
      "pattern": "무엇보다도",
      "flags": "g",
      "min": 2,
      "skipAround": "무엇보다도 먼저"
    },
    "examples": {
      "hit": [
        "무엇보다도 안전이 우선이다. 무엇보다도 시간이 부족하다.",
        "무엇보다도 신뢰가 필요하다. 무엇보다도 속도가 핵심이다."
      ],
      "miss": [
        "무엇보다 먼저 손을 씻으세요.",
        "무엇인지는 나중에 말한다.",
        "무엇보다 먼저 물을 주세요.",
        "안전이 우선이다.",
        "시간이 부족하다.",
        "무엇보다도 먼저 확인한다.",
        "무엇보다도 중요한 결정이다.",
        "역 앞 괜찮지?"
      ]
    }
  },
  {
    "id": "KT048",
    "name": "gwaeoni",
    "category": "ai-style",
    "severity": "warning",
    "description": "‘과언이 아니다/두말할 나위’ 상투 맺음",
    "reason": "it is no exaggeration to say의 직역·상투 종결입니다. 주장을 바로 쓰세요.",
    "suggestions": [
      "혁신이다",
      "필수다",
      "분명히 중요하다"
    ],
    "matcher": {
      "type": "regex",
      "pattern": "과언이 아니(?:다|라)|과언이 아닙니|두말할 나위",
      "flags": "g"
    },
    "examples": {
      "hit": [
        "혁신이라고 해도 과언이 아니다.",
        "필수라고 해도 과언이 아닙니다.",
        "두말할 나위 없이 분명하다."
      ],
      "miss": [
        "과언을 했다.",
        "과장이다.",
        "나위가 없다.",
        "분명히 혁신이다.",
        "꼭 필요하다.",
        "말할 것도 없이 갔다.",
        "어제 그집 갔는데 국이 진짜 시원했어."
      ]
    }
  },
  {
    "id": "KT049",
    "name": "dasi-malhae",
    "category": "ai-style",
    "severity": "info",
    "description": "‘다시 말해/다시 말하면’ 군더더기 반복",
    "reason": "한 글에서 ‘다시 말해/다시 말하면’을 반복하면 in other words를 옮긴 군더더기로 읽힙니다. 한 번은 사람 글에서도 흔하니 잡지 않습니다.",
    "suggestions": [
      "예산이 부족하다",
      "일정이 밀렸다",
      "실험이 남았다"
    ],
    "matcher": {
      "type": "density",
      "pattern": "다시 말해(?:서)?|다시 말하면",
      "flags": "g",
      "min": 2
    },
    "examples": {
      "hit": [
        "다시 말해 예산이 부족하다. 다시 말하면 실험이 남았다.",
        "다시 말해서 일정이 밀렸다. 다시 말해 사람이 부족하다."
      ],
      "miss": [
        "다시 말했다.",
        "말로 했다.",
        "다시 한번 설명했다.",
        "예산이 부족하다.",
        "다시 가서 말했다.",
        "한 말로 정리했다.",
        "다시 말해서 이해가 됐다.",
        "다시 말해 예산을 늘린다.",
        "응 좋아. 그럼 여섯 시에 보자."
      ]
    }
  },
  {
    "id": "KT050",
    "name": "ujeonjeogeuro",
    "category": "ai-style",
    "severity": "info",
    "description": "‘우선적으로/최종적으로’ 충전 부사",
    "reason": "primarily / finally를 옮긴 충전 부사입니다. ‘먼저’, ‘마지막에’처럼 짧은 말을 쓰세요. 일상적인 ‘우선’, ‘최종 결과’는 잡지 않습니다.",
    "suggestions": [
      "먼저 검토한다",
      "마지막에 실험을 마쳤다",
      "우선 예산을 확보했다"
    ],
    "matcher": {
      "type": "any",
      "matchers": [
        {
          "type": "regex",
          "pattern": "우선적으로",
          "flags": "g"
        },
        {
          "type": "sentence-start",
          "pattern": "최종적으로"
        }
      ]
    },
    "examples": {
      "hit": [
        "우선적으로 검토한다.",
        "최종적으로 실험을 마쳤다.",
        "우선적으로 예산을 확보했다."
      ],
      "miss": [
        "우선 검토한다.",
        "최종 결과를 본다.",
        "결론적으로 실험은 성공했다.",
        "먼저 검토한다.",
        "실험을 마쳤다.",
        "우선순위가 높다.",
        "다음에 또 갈래."
      ]
    }
  }
];
