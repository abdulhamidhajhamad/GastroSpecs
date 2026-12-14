import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "@/modules/auth/presentation/jwt-auth.guard";
import {
  ContactDto,
  CreateCatalogDto,
  CreateOfferDto,
  CreateSupplierDto,
  SearchQueryDto,
  SupplierSearchDto,
  UpdateCatalogDto,
  UpdateOfferDto,
  UpdateSupplierDto,
} from "../application/dto/sourcing.dto";
import { OfferUseCases } from "../application/offer.use-cases";
import { SupplierUseCases } from "../application/supplier.use-cases";

const Id = () => Param("id", ParseUUIDPipe);

/** Dashboard API for suppliers, their contacts and what they make. Every route requires a signed-in admin. */
@Controller("admin/sourcing")
@UseGuards(JwtAuthGuard)
export class SourcingController {
  constructor(
    private readonly suppliers: SupplierUseCases,
    private readonly offers: OfferUseCases,
  ) {}

  // --- Suppliers -------------------------------------------------------------------------------------

  /** `?q=refrigerator` (a name, a category or a contact) and/or `?category=refrigeration`. */
  @Get("suppliers")
  listSuppliers(@Query() { q, category }: SupplierSearchDto) {
    return this.suppliers.list(q, category);
  }

  @Get("suppliers/:id")
  getSupplier(@Id() id: string) {
    return this.suppliers.get(id);
  }

  @Post("suppliers")
  createSupplier(@Body() body: CreateSupplierDto) {
    return this.suppliers.create(body);
  }

  @Patch("suppliers/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  updateSupplier(@Id() id: string, @Body() body: UpdateSupplierDto) {
    return this.suppliers.update(id, body);
  }

  @Delete("suppliers/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteSupplier(@Id() id: string) {
    return this.suppliers.delete(id);
  }

  // --- Contacts --------------------------------------------------------------------------------------

  @Post("suppliers/:id/contacts")
  addContact(@Id() supplierId: string, @Body() body: ContactDto) {
    return this.suppliers.addContact(supplierId, body);
  }

  @Patch("contacts/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  updateContact(@Id() id: string, @Body() body: ContactDto) {
    return this.suppliers.updateContact(id, body);
  }

  @Delete("contacts/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteContact(@Id() id: string) {
    return this.suppliers.deleteContact(id);
  }

  // --- Catalogs ------------------------------------------------------------------------------------

  @Post("suppliers/:id/catalogs")
  addCatalog(@Id() supplierId: string, @Body() body: CreateCatalogDto) {
    return this.suppliers.addCatalog(supplierId, body);
  }

  @Patch("catalogs/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  updateCatalog(@Id() id: string, @Body() body: UpdateCatalogDto) {
    return this.suppliers.updateCatalog(id, body);
  }

  @Delete("catalogs/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteCatalog(@Id() id: string) {
    return this.suppliers.deleteCatalog(id);
  }

  // --- Offers ----------------------------------------------------------------------------------------

  /** `?q=GS-FRY-0001` (or a name, or a supplier's model) → matching products with all their suppliers. */
  @Get("products")
  searchProducts(@Query() { q }: SearchQueryDto) {
    return this.offers.search(q);
  }

  @Get("products/:id/offers")
  productOffers(@Id() productId: string) {
    return this.offers.listForProduct(productId);
  }

  @Post("offers")
  addOffer(@Body() body: CreateOfferDto) {
    return this.offers.add(body);
  }

  @Patch("offers/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  updateOffer(@Id() id: string, @Body() body: UpdateOfferDto) {
    return this.offers.update(id, body);
  }

  @Delete("offers/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteOffer(@Id() id: string) {
    return this.offers.delete(id);
  }
}
