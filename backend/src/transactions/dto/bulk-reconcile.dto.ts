import {
  IsArray,
  ArrayMaxSize,
  IsDateString,
  IsOptional,
  IsUUID,
  Max,
  Min,
  ValidateIf,
} from "class-validator";
import { Transform } from "class-transformer";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsMoneyAmount } from "../../common/validators/is-money-amount.validator";
import {
  emptyBalanceAsNull,
  STATEMENT_BALANCE_MAX_MAGNITUDE,
} from "../../accounts/dto/account-statement.dto";

/**
 * How many rows one reconcile may cover. A first reconciliation of an imported
 * history is every row the account has ever held, and it commits whole or not
 * at all, so the ceiling sits well above any one account's register rather
 * than at a page size; 100,000 ids are about 4 MB of JSON, inside the 10 MB
 * body limit in main.ts.
 */
export const BULK_RECONCILE_MAX_IDS = 100_000;

export class BulkReconcileDto {
  @ApiProperty({
    description: "Array of transaction IDs to reconcile",
    type: [String],
  })
  @IsArray()
  @ArrayMaxSize(BULK_RECONCILE_MAX_IDS)
  @IsUUID("4", { each: true })
  transactionIds: string[];

  @ApiProperty({
    description: "Reconciliation date (YYYY-MM-DD format)",
  })
  @IsDateString()
  reconciledDate: string;

  @ApiPropertyOptional({
    example: -1234.56,
    nullable: true,
    description:
      "The statement balance reconciled to, signed like the account balance. Recorded on the account's statement for reconciledDate in the same transaction; omitted or null keeps a stored balance.",
  })
  @Transform(emptyBalanceAsNull)
  @IsOptional()
  @ValidateIf((_o, v) => v !== null && v !== "")
  @IsMoneyAmount()
  @Min(-STATEMENT_BALANCE_MAX_MAGNITUDE)
  @Max(STATEMENT_BALANCE_MAX_MAGNITUDE)
  statementBalance?: number | null;
}
