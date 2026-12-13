import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
  registerDecorator,
} from 'class-validator';
import { JSONSchema } from 'class-validator-jsonschema';
import { THREADS_POLL_OPTION_BYTE_LIMIT, threadsPollOptionBytes } from '@gitroom/helpers/utils/threads-publish-options';

function ThreadsPollBytesLimit(): PropertyDecorator {
  return (target, key) => registerDecorator({
    name: 'threadsPollBytesLimit',
    target: target.constructor,
    propertyName: String(key),
    options: { message: 'Threads API limits each poll option to 25 UTF-8 bytes.' },
    validator: {
      validate: (value: unknown) =>
        typeof value === 'string' &&
        threadsPollOptionBytes(value) <= THREADS_POLL_OPTION_BYTE_LIMIT,
    },
  });
}

export class ThreadsDto {
  @IsOptional()
  @IsBoolean()
  @JSONSchema({
    description: 'Labels the post as AI generated (Threads shows the "AI info" label).',
  })
  made_with_ai?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Matches(/^[^.&]*$/, {
    message: 'Threads topic tag cannot contain periods or ampersands',
  })
  topic_tag?: string;

  @IsOptional()
  @IsBoolean()
  poll_enabled?: boolean;

  @ValidateIf((o) => o.poll_enabled)
  @IsString()
  @IsNotEmpty({
    message: 'Threads polls require at least two options.',
  })
  @Matches(/\S/, {
    message: 'Threads polls require at least two options.',
  })
  @ThreadsPollBytesLimit()
  poll_option_a?: string;

  @ValidateIf((o) => o.poll_enabled)
  @IsString()
  @IsNotEmpty({
    message: 'Threads polls require at least two options.',
  })
  @Matches(/\S/, {
    message: 'Threads polls require at least two options.',
  })
  @ThreadsPollBytesLimit()
  poll_option_b?: string;

  @ValidateIf((o, value) => o.poll_enabled === true && value != null)
  @IsString()
  @ThreadsPollBytesLimit()
  poll_option_c?: string;

  @ValidateIf((o, value) => o.poll_enabled === true && value != null)
  @IsString()
  @ThreadsPollBytesLimit()
  poll_option_d?: string;
}
