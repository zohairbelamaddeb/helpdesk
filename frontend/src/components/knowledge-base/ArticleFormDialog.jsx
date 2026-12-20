import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useCreateArticle, useUpdateArticle } from '@/hooks/useKnowledgeBase';
import { useToast } from '@/context/ToastContext';
const schema = z.object({
    title: z.string().min(3, 'Le titre est requis').max(255),
    category: z.string().optional(),
    excerpt: z.string().max(500).optional(),
    content: z.string().min(10, 'Le contenu est requis'),
    is_published: z.boolean(),
});
export function ArticleFormDialog({ article, trigger }) {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();
    const createArticle = useCreateArticle();
    const updateArticle = useUpdateArticle(article?.id ?? 0);
    const isEdit = !!article;
    const { register, handleSubmit, watch, setValue, reset, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            title: article?.title ?? '',
            category: article?.category ?? '',
            excerpt: article?.excerpt ?? '',
            content: article?.content ?? '',
            is_published: article?.is_published ?? false,
        },
    });
    const handleOpenChange = (next) => {
        setOpen(next);
        if (next) {
            reset({
                title: article?.title ?? '',
                category: article?.category ?? '',
                excerpt: article?.excerpt ?? '',
                content: article?.content ?? '',
                is_published: article?.is_published ?? false,
            });
        }
    };
    const onSubmit = async (values) => {
        try {
            if (isEdit) {
                await updateArticle.mutateAsync(values);
                toast({ title: 'Article mis à jour', variant: 'success' });
            }
            else {
                await createArticle.mutateAsync(values);
                toast({ title: 'Article créé', variant: 'success' });
            }
            setOpen(false);
        }
        catch (err) {
            toast({ title: 'Échec de l\'enregistrement', description: err.message, variant: 'error' });
        }
    };
    return (<Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Modifier l'article" : 'Nouvel article'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Mettez à jour le contenu de cet article.' : 'Rédigez un nouvel article pour votre base de connaissances.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">Titre</Label>
            <Input id="title" {...register('title')}/>
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="category">Catégorie (facultatif)</Label>
            <Input id="category" placeholder="ex. Facturation" {...register('category')}/>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="excerpt">Extrait (facultatif)</Label>
            <Textarea id="excerpt" rows={2} {...register('excerpt')}/>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="content">Contenu</Label>
            <Textarea id="content" rows={8} {...register('content')}/>
            {errors.content && <p className="text-xs text-destructive">{errors.content.message}</p>}
          </div>

          <div className="flex items-center gap-2">
            <Switch id="is_published" checked={watch('is_published')} onCheckedChange={(checked) => setValue('is_published', checked)}/>
            <Label htmlFor="is_published">Publier l'article</Label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {isEdit ? 'Enregistrer' : "Créer l'article"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>);
}
