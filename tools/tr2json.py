# Turns tools/tr/<lang>_skills.txt + <lang>_rest.txt into data/i18n/<lang>.json
import json,sys,os
lang=sys.argv[1];d='/home/claude/repo/tools/tr/'
out={'levels':[],'countries':{},'skills':{},'professions':{}}
for line in open(d+lang+'_skills.txt',encoding='utf8'):
    line=line.rstrip('\n')
    if not line:continue
    i,n,l=line.split('|',2);out['skills'][i]=[n,l]
mode='prof'
for line in open(d+lang+'_rest.txt',encoding='utf8'):
    line=line.rstrip('\n')
    if not line:continue
    if line=='#levels':mode='lv';continue
    if line=='#countries':mode='c';continue
    parts=line.split('|')
    if mode=='prof':out['professions'][parts[0]]=parts[1]
    elif mode=='lv':out['levels'].append(parts[1])
    else:
        c={'name':parts[1]}
        if len(parts)>2:c['regions']=dict(x.split('=',1) for x in parts[2].split(','))
        out['countries'][parts[0]]=c
json.dump(out,open(f'/home/claude/repo/data/i18n/{lang}.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
print(lang,len(out['skills']),len(out['professions']),len(out['levels']),len(out['countries']))
