"""Gera exercicios/biblioteca.json a partir da free-exercise-db (domínio público).

Uso: python3 -I ferramentas/fedb/gerar.py <caminho do dist/exercises.json>

A base original não fica no repositório: baixe dist/exercises.json de
https://github.com/yuhonas/free-exercise-db e passe o caminho. As traduções
(nomes e instruções em português) ficam em ferramentas/fedb/instr-*.txt e
nomes-1.txt, uma linha por exercício, na ordem do arquivo original.
"""
import glob
import json
import os
import re
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))

MUSCULO = {
    'abdominals': 'Abdômen', 'abductors': 'Abdutores', 'adductors': 'Adutores', 'biceps': 'Bíceps',
    'calves': 'Panturrilhas', 'chest': 'Peito', 'forearms': 'Antebraços', 'glutes': 'Glúteos',
    'hamstrings': 'Posteriores de coxa', 'lats': 'Dorsais', 'lower back': 'Lombar',
    'middle back': 'Meio das costas', 'neck': 'Pescoço', 'quadriceps': 'Quadríceps',
    'shoulders': 'Ombros', 'traps': 'Trapézio', 'triceps': 'Tríceps',
}
EQUIP = {
    'body only': 'Peso do corpo', 'barbell': 'Barra', 'other': 'Outros', 'dumbbell': 'Halteres',
    'cable': 'Polia', 'machine': 'Máquina', 'kettlebells': 'Kettlebell', 'bands': 'Elástico',
    'medicine ball': 'Medicine ball', 'exercise ball': 'Bola suíça', 'foam roll': 'Rolo de espuma',
    'e-z curl bar': 'Barra W', None: 'Nenhum',
}
NIVEL = {'beginner': 'Iniciante', 'intermediate': 'Intermediário', 'expert': 'Avançado'}
CATEG = {
    'strength': 'Força', 'stretching': 'Alongamento', 'plyometrics': 'Pliometria',
    'powerlifting': 'Powerlifting', 'cardio': 'Cardio', 'olympic weightlifting': 'Levantamento olímpico',
    'strongman': 'Strongman',
}
# Exercício da base -> exercício que o app já tem (mesmo movimento: vira um só).
NO_APP = {
    'Barbell_Bench_Press_-_Medium_Grip': 'supino-reto', 'Barbell_Incline_Bench_Press_-_Medium_Grip': 'supino-inclinado',
    'Dumbbell_Bench_Press': 'supino-halteres', 'Dumbbell_Flyes': 'crucifixo', 'Cable_Crossover': 'crossover',
    'Pushups': 'flexao', 'Wide-Grip_Lat_Pulldown': 'puxada-frente', 'Bent_Over_Barbell_Row': 'remada-curvada',
    'Seated_Cable_Rows': 'remada-baixa', 'One-Arm_Dumbbell_Row': 'remada-unilateral', 'Pullups': 'barra-fixa',
    'Barbell_Deadlift': 'levantamento-terra', 'Straight-Arm_Pulldown': 'pulldown',
    'Bent_Over_Two-Arm_Long_Bar_Row': 'remada-cavalinho', 'Decline_Barbell_Bench_Press': 'supino-declinado',
    'Butterfly': 'peck-deck', 'Barbell_Squat': 'agachamento', 'Smith_Machine_Squat': 'agachamento-smith',
    'Leg_Press': 'leg-press', 'Leg_Extensions': 'cadeira-extensora', 'Lying_Leg_Curls': 'mesa-flexora',
    'Stiff-Legged_Barbell_Deadlift': 'stiff', 'Dumbbell_Lunges': 'afundo', 'Split_Squat_with_Dumbbells': 'bulgaro',
    'Barbell_Hip_Thrust': 'elevacao-pelvica', 'Thigh_Abductor': 'cadeira-abdutora', 'Standing_Calf_Raises': 'panturrilha',
    'Seated_Calf_Raise': 'panturrilha-sentado', 'Calf_Press_On_The_Leg_Press_Machine': 'panturrilha-leg-press',
    'Front_Barbell_Squat': 'agachamento-frontal', 'Hack_Squat': 'agachamento-hack', 'Goblet_Squat': 'agachamento-goblet',
    'Barbell_Walking_Lunge': 'passada', 'Romanian_Deadlift': 'terra-romeno', 'Seated_Leg_Curl': 'cadeira-flexora',
    'One-Legged_Cable_Kickback': 'coice-polia', 'Thigh_Adductor': 'cadeira-adutora',
    'Barbell_Shoulder_Press': 'desenvolvimento', 'Side_Lateral_Raise': 'elevacao-lateral',
    'Front_Dumbbell_Raise': 'elevacao-frontal', 'Reverse_Flyes': 'crucifixo-inverso', 'Dumbbell_Shrug': 'encolhimento',
    'Dumbbell_Shoulder_Press': 'desenvolvimento-halteres', 'Face_Pull': 'face-pull', 'Barbell_Curl': 'rosca-direta',
    'Dumbbell_Alternate_Bicep_Curl': 'rosca-alternada', 'Hammer_Curls': 'rosca-martelo',
    'Triceps_Pushdown': 'triceps-pulley', 'EZ-Bar_Skullcrusher': 'triceps-testa', 'Seated_Triceps_Press': 'triceps-frances',
    'Dips_-_Triceps_Version': 'mergulho', 'Preacher_Curl': 'rosca-scott', 'Concentration_Curls': 'rosca-concentrada',
    'Close-Grip_Barbell_Bench_Press': 'supino-fechado', 'Seated_Palm-Up_Barbell_Wrist_Curl': 'rosca-punho',
    'Reverse_Barbell_Curl': 'rosca-inversa', 'Crunches': 'abdominal', 'Reverse_Crunch': 'abdominal-infra',
    'Plank': 'prancha', 'Side_Bridge': 'prancha-lateral', 'Cable_Crunch': 'abdominal-polia',
    'Hyperextensions_Back_Extensions': 'hiperextensao', 'Burpees': 'burpee', 'Jumping_Jacks': 'polichinelo',
    'Walking_Outdoor': 'caminhada', 'Walking_Treadmill': 'caminhada', 'Running_Outdoor': 'corrida',
    'Running_Treadmill': 'corrida', 'Jogging_Treadmill': 'corrida-leve', 'Bicycling_Stationary': 'bike-ergometrica',
    'Bicycling': 'bike', 'Elliptical_Trainer': 'eliptico', 'Stairmaster': 'escada', 'Rowing_Stationary': 'remo',
    'Swimming_Freestyle': 'natacao', 'Rope_Jumping': 'pular-corda',
}
# Animação usada por exercícios do app (os demais usam a de mesmo id).
ANIM_ALIAS = {'triceps-pulley': 'triceps-polia', 'caminhada': 'esteira', 'caminhada-rapida': 'esteira',
              'esteira-inclinada': 'esteira', 'corrida-leve': 'corrida', 'bike-ergometrica': 'bicicleta',
              'bike': 'bicicleta', 'spinning': 'bicicleta'}
# Grupo do app -> músculo e categoria da biblioteca, para exercícios que só o app tem.
GRUPO = {'Peito': ['Peito'], 'Costas': ['Dorsais'], 'Pernas': ['Quadríceps'], 'Ombros': ['Ombros'],
         'Braços': ['Bíceps'], 'Core': ['Abdômen'], 'Funcional': [], 'Cardio': [], 'Esportes': [], 'Mobilidade': []}
CAT_GRUPO = {'Cardio': 'Cardio', 'Esportes': 'Cardio', 'Mobilidade': 'Alongamento', 'Funcional': 'Pliometria'}
MUSC_ANIM = {'peitoral': 'Peito', 'peitoral_superior': 'Peito', 'dorsal': 'Dorsais', 'trapezio': 'Trapézio',
             'romboides': 'Meio das costas', 'lombar': 'Lombar', 'deltoide_anterior': 'Ombros', 'deltoide_lateral': 'Ombros',
             'deltoide_posterior': 'Ombros', 'biceps': 'Bíceps', 'triceps': 'Tríceps', 'antebraco': 'Antebraços',
             'abdomen': 'Abdômen', 'obliquos': 'Abdômen', 'quadriceps': 'Quadríceps', 'gluteos': 'Glúteos',
             'posterior': 'Posteriores de coxa', 'panturrilha': 'Panturrilhas', 'adutores': 'Adutores', 'abdutores': 'Abdutores'}


def ler_traducoes():
    nomes, passos = {}, {}
    with open(os.path.join(AQUI, 'nomes-1.txt'), encoding='utf-8') as f:
        for i, linha in enumerate(f):
            en, pt = linha.rstrip('\n').split('|')
            nomes[i] = (en, pt)
    for arq in sorted(glob.glob(os.path.join(AQUI, 'instr-*.txt'))):
        with open(arq, encoding='utf-8') as f:
            for linha in f:
                linha = linha.rstrip('\n')
                if not linha:
                    continue
                partes = linha.split('|')
                i = int(partes[0])
                if len(partes) == 3:
                    nomes[i] = (None, partes[1])
                passos[i] = [p.strip() for p in partes[-1].split('//') if p.strip()]
    return nomes, passos


def exercicios_app():
    html = open(os.path.join(RAIZ, 'index.html'), encoding='utf-8').read()
    bloco = html[html.index('const EXERCICIOS = ['):html.index('].map(([id, nome, grupo, tipo, met])')]
    return [dict(id=m[0], nome=m[1], grupo=m[2], tipo=m[3], met=float(m[4]))
            for m in re.findall(r"\['([\w-]+)', '([^']+)', '([^']+)', '(\w+)', ([\d.]+)\]", bloco)]


def tipo_met(e):
    """Tipo de registro e MET aproximado para exercícios que o app não tinha."""
    c, n = e['category'], e['name'].lower()
    if c == 'cardio':
        return 'duracao', 7
    if c == 'stretching':
        return 'duracao', 2.3
    if e['force'] == 'static' and re.search(r'plank|bridge|hold|hang|vacuum|isometric', n):
        return 'tempo', 3.8
    if c == 'plyometrics':
        return 'carga', 8
    if c in ('strongman', 'olympic weightlifting', 'powerlifting'):
        return 'carga', 6
    return 'carga', 3.5 if e['mechanic'] == 'isolation' else 5


def main(caminho):
    base = json.load(open(caminho, encoding='utf-8'))
    nomes, passos = ler_traducoes()
    app = exercicios_app()
    app_id = {a['id']: a for a in app}
    anims = {os.path.basename(p)[:-5]: json.load(open(p, encoding='utf-8'))
             for p in glob.glob(os.path.join(RAIZ, 'exercicios/anim/*.json')) if not p.endswith('indice.json')}
    anim_de = lambda i: (ANIM_ALIAS.get(i, i) if ANIM_ALIAS.get(i, i) in anims else None)

    faltam = [i for i in range(len(base)) if i not in nomes or i not in passos]
    if faltam:
        sys.exit(f'Sem tradução: {faltam[:10]}')
    for i, e in enumerate(base):
        en = nomes[i][0]
        if en is not None and en != e['name']:
            sys.exit(f'Nome fora de ordem na linha {i}: {en!r} ≠ {e["name"]!r}')
    for k, v in NO_APP.items():
        if v not in app_id:
            sys.exit(f'Exercício do app inexistente: {v}')

    itens, usados = [], set()
    for i, e in enumerate(base):
        a = app_id.get(NO_APP.get(e['id']))
        tipo, met = (a['tipo'], a['met']) if a else tipo_met(e)
        item = {
            'id': e['id'], 'n': a['nome'] if a else nomes[i][1], 'en': e['name'],
            'm': [MUSCULO[x] for x in e['primaryMuscles']],
            's': [MUSCULO[x] for x in e['secondaryMuscles'] if x not in e['primaryMuscles']],
            'e': EQUIP[e['equipment']], 'l': NIVEL[e['level']], 'c': CATEG[e['category']],
            'i': passos[i], 'img': len(e['images']), 'tipo': tipo, 'met': met,
        }
        if a:
            if a['id'] in usados:  # vários da base no mesmo exercício do app: o primeiro fica com o id
                item['dup'] = a['id']
            else:
                item['app'] = a['id']
                usados.add(a['id'])
            an = anim_de(a['id'])
            if an:
                item['anim'] = an
        itens.append(item)

    # Exercícios que só o app tem entram também, sem imagem.
    for a in app:
        if a['id'] in usados:
            continue
        an = anim_de(a['id'])
        t = anims[an]['texto'] if an else None
        mus = anims[an]['musculos'] if an else None
        prim = list(dict.fromkeys(MUSC_ANIM[m] for m in mus['principal'])) if mus else GRUPO[a['grupo']]
        sec = [x for x in dict.fromkeys(MUSC_ANIM[m] for m in mus['auxiliar'])] if mus else []
        itens.append({
            'id': 'app-' + a['id'], 'n': a['nome'], 'en': None, 'm': prim, 's': [x for x in sec if x not in prim],
            'e': ', '.join(anims[an].get('equipNomes') or []) or 'Nenhum' if an else 'Nenhum',
            'l': 'Iniciante', 'c': CAT_GRUPO.get(a['grupo'], 'Força'),
            'i': ([t['inicio']] + t['passos']) if t else [], 'img': 0, 'tipo': a['tipo'], 'met': a['met'], 'app': a['id'],
            **({'anim': an} if an else {}),
        })
    # Junta variações da base que caíram no mesmo exercício do app num só item.
    final = []
    for it in itens:
        if 'dup' in it:
            continue
        final.append(it)
    final.sort(key=lambda x: x['n'].lower())
    saida = {
        'fonte': {'nome': 'Free Exercise DB', 'url': 'https://github.com/yuhonas/free-exercise-db', 'licenca': 'Unlicense (domínio público)',
                  'imagens': 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'},
        'itens': final,
    }
    destino = os.path.join(RAIZ, 'exercicios/biblioteca.json')
    with open(destino, 'w', encoding='utf-8') as f:
        json.dump(saida, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')
    base_n = sum(1 for x in final if not x['id'].startswith('app-'))
    print(f'base: {len(base)} importados, {len(base)} traduzidos, {sum(1 for e in base if not e["images"])} sem imagem')
    print(f'biblioteca: {len(final)} itens ({base_n} da base, {len(final) - base_n} só do app); '
          f'{sum(1 for x in itens if "dup" in x)} variações juntadas a outro item')
    print(f'com boneco 3D: {sum(1 for x in final if x.get("anim"))}; ligados ao app: {sum(1 for x in final if x.get("app"))}')
    print(f'{os.path.getsize(destino) // 1024} KB')


if __name__ == '__main__':
    main(sys.argv[1])
