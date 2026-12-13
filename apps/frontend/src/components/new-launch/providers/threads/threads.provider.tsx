'use client';

import {
  PostComment,
  withProvider,
} from '@gitroom/frontend/components/new-launch/providers/high.order.provider';
import { ThreadFinisher } from '@gitroom/frontend/components/new-launch/finisher/thread.finisher';
import { Input } from '@gitroom/react/form/input';
import { Checkbox } from '@gitroom/react/form/checkbox';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { THREADS_POLL_OPTION_BYTE_LIMIT, threadsPollOptionBytes } from '@gitroom/helpers/utils/threads-publish-options';
import { useSettings } from '@gitroom/frontend/components/launches/helpers/use.values';
import { ThreadsDto } from '@gitroom/nestjs-libraries/dtos/posts/providers-settings/threads.dto';
import { ThreadsPreview } from './threads.preview';

const PollByteCounter = ({ value }: { value: unknown }) => {
  const length = threadsPollOptionBytes(typeof value === 'string' ? value : '');
  const exceedsLimit = length > THREADS_POLL_OPTION_BYTE_LIMIT;

  return (
    <div
      className={`text-xs ${
        exceedsLimit ? 'text-red-500' : 'opacity-60'
      }`}
    >
      {length}/{THREADS_POLL_OPTION_BYTE_LIMIT} UTF-8 bytes
      {exceedsLimit ? ' — too long for the Threads API' : ''}
    </div>
  );
};

const SettingsComponent = () => {
  const t = useT();
  const { register, watch } = useSettings();

  const pollEnabled = watch('poll_enabled');
  const pollOptionA = watch('poll_option_a');
  const pollOptionB = watch('poll_option_b');
  const pollOptionC = watch('poll_option_c');
  const pollOptionD = watch('poll_option_d');

  return (
    <>
      <Input
        label="Topic tag (Threads)"
        {...register('topic_tag')}
      />

      <div className="mt-5 flex flex-col gap-[10px] border-tableBorder border p-[15px] rounded-lg mb-5">
        <Checkbox
          label="Add a poll"
          {...register('poll_enabled')}
        />

        {pollEnabled && (
          <div className="flex flex-col gap-[10px]">
            <div>
              <Input
                label="Poll option 1"
                {...register('poll_option_a')}
              />
              <PollByteCounter value={pollOptionA} />
            </div>

            <div>
              <Input
                label="Poll option 2"
                {...register('poll_option_b')}
              />
              <PollByteCounter value={pollOptionB} />
            </div>

            <div>
              <Input
                label="Poll option 3 (optional)"
                {...register('poll_option_c')}
              />
              <PollByteCounter value={pollOptionC} />
            </div>

            <div>
              <Input
                label="Poll option 4 (optional)"
                {...register('poll_option_d')}
              />
              <PollByteCounter value={pollOptionD} />
            </div>

            <div className="text-sm opacity-70">
              Threads polls are available for text-only posts. When publishing
              through the Threads API, each poll option can contain up to 25
              UTF-8 bytes.
            </div>
          </div>
        )}
      </div>

      <div className="mb-5">
        <Checkbox
          label={t('label_made_with_ai', 'Made with AI')}
          {...register('made_with_ai')}
        />
      </div>
      <ThreadFinisher />
    </>
  );
};

export default withProvider({
  postComment: PostComment.POST,
  minimumCharacters: [],
  SettingsComponent: SettingsComponent,
  CustomPreviewComponent: ThreadsPreview,
  dto: ThreadsDto,
  maximumCharacters: 500,
});
