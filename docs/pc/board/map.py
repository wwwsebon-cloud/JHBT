import glob,json,os
R='C:/Users/User/Desktop/JHBT/'; D=os.path.dirname(os.path.abspath(__file__)).replace('\\','/')+'/'; M={'T':R+'fonts/u5/MaplestoryOTFBold.woff','B':R+'fonts/u5/GangwonEduPowerExtraBoldA.woff'}
for f in glob.glob(R+'icons/pt/*.webp'): M.setdefault(os.path.basename(f).rsplit('-',1)[0],f.replace('\\','/'))
for f in glob.glob(R+'icons/u5/*.webp'): M['i-'+os.path.basename(f)[:-5]]=f.replace('\\','/')
for f in glob.glob(R+'emo/thumb/*.png'): M['e-'+os.path.basename(f)[:-4]]=f.replace('\\','/')
for f in glob.glob(D+'a/*.*'): M[os.path.basename(f).rsplit('.',1)[0]]=f.replace('\\','/')
json.dump(M,open(D+'map.json','w',encoding='utf-8'),ensure_ascii=False,indent=0); print(len(M))
